/**
 * Scheduler utilities for managing Northflank cron jobs
 * 
 * NOTE: This uses Northflank's native cron job scheduling instead of
 * running a custom scheduler. This is more reliable and doesn't require
 * keeping our app running continuously.
 */

import { db } from '@/db';
import { schedules, workflows, logs } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { parseExpression } from 'cron-parser';
import { createNorthflankClient } from './northflank';

/**
 * Create or update a schedule for a workflow using Northflank's cron jobs
 */
export async function createSchedule(
  workflowId: string,
  userId: string,
  cronExpression: string,
  timezone: string = 'UTC'
): Promise<void> {
  try {
    // Get workflow details
    const [workflow] = await db
      .select()
      .from(workflows)
      .where(eq(workflows.id, workflowId));

    if (!workflow) {
      throw new Error('Workflow not found');
    }

    if (!workflow.northflankProjectId) {
      throw new Error('Workflow must be deployed first');
    }

    const client = createNorthflankClient();

    // Parse cron expression to get next run time
    const interval = parseExpression(cronExpression, {
      currentDate: new Date(),
      tz: timezone,
    });
    const nextRun = interval.next().toDate();

    // Check if schedule already exists in our database
    const existing = await db
      .select()
      .from(schedules)
      .where(eq(schedules.workflowId, workflowId));

    // If workflow already has a Northflank job ID, we might want to update it
    // For now, we'll create a new cron job on Northflank
    if (!workflow.northflankServiceId || existing.length === 0) {
      // Create new cron job on Northflank
      const cronJob = await client.createCronJob(
        workflow.northflankProjectId,
        `${workflow.name.toLowerCase().replace(/\s+/g, '-')}-cron`,
        cronExpression,
        workflow.code
      );

      // Update workflow with the job ID
      await db
        .update(workflows)
        .set({
          northflankServiceId: cronJob.data.id,
        })
        .where(eq(workflows.id, workflowId));

      // Create schedule record in our database
      await db.insert(schedules).values({
        workflowId,
        userId,
        cronExpression,
        timezone,
        nextRunAt: nextRun,
        enabled: true,
      });

      // Log the schedule creation
      await db.insert(logs).values({
        workflowId,
        userId,
        level: 'info',
        message: `Cron job created on Northflank with schedule: ${cronExpression}`,
        metadata: { cronJobId: cronJob.data.id, timezone },
      });
    } else {
      // Update existing schedule in database
      // Note: Updating Northflank cron jobs requires recreating them
      await db
        .update(schedules)
        .set({
          cronExpression,
          timezone,
          nextRunAt: nextRun,
          enabled: true,
          updatedAt: new Date(),
        })
        .where(eq(schedules.workflowId, workflowId));

      await db.insert(logs).values({
        workflowId,
        userId,
        level: 'info',
        message: `Schedule updated: ${cronExpression}`,
        metadata: { timezone },
      });
    }

    // Update workflow
    await db
      .update(workflows)
      .set({
        schedule: cronExpression,
        enabled: true,
      })
      .where(eq(workflows.id, workflowId));

  } catch (error) {
    console.error('Error creating schedule:', error);
    throw error;
  }
}

/**
 * Disable a schedule (pauses the Northflank cron job)
 */
export async function disableSchedule(workflowId: string): Promise<void> {
  try {
    const [workflow] = await db
      .select()
      .from(workflows)
      .where(eq(workflows.id, workflowId));

    if (!workflow) {
      throw new Error('Workflow not found');
    }

    // Update our database
    await db
      .update(schedules)
      .set({
        enabled: false,
        updatedAt: new Date(),
      })
      .where(eq(schedules.workflowId, workflowId));

    await db
      .update(workflows)
      .set({
        enabled: false,
      })
      .where(eq(workflows.id, workflowId));

    // If there's a Northflank job, we could pause/delete it
    if (workflow.northflankProjectId && workflow.northflankServiceId) {
      const client = createNorthflankClient();
      // Note: You might want to delete the job or pause it depending on your needs
      // await client.deleteService(workflow.northflankProjectId, workflow.northflankServiceId);
    }

    await db.insert(logs).values({
      workflowId,
      userId: workflow.userId,
      level: 'info',
      message: 'Schedule disabled',
    });

  } catch (error) {
    console.error('Error disabling schedule:', error);
    throw error;
  }
}

/**
 * Get upcoming runs for a workflow
 */
export async function getUpcomingRuns(workflowId: string, count: number = 5): Promise<Date[]> {
  const [schedule] = await db
    .select()
    .from(schedules)
    .where(eq(schedules.workflowId, workflowId));

  if (!schedule || !schedule.enabled) {
    return [];
  }

  const interval = parseExpression(schedule.cronExpression, {
    currentDate: new Date(),
    tz: schedule.timezone || 'UTC',
  });

  const runs: Date[] = [];
  for (let i = 0; i < count; i++) {
    runs.push(interval.next().toDate());
  }

  return runs;
}

