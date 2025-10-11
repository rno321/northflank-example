import { NextResponse } from 'next/server';
import { db } from '@/db';
import { workflows, workflowRuns, logs } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { createNorthflankClient } from '@/lib/northflank';

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const userId = req.headers.get('x-user-id') || 'demo-user';
    const { id } = params;

    // Get workflow
    const [workflow] = await db
      .select()
      .from(workflows)
      .where(and(eq(workflows.id, id), eq(workflows.userId, userId)));

    if (!workflow) {
      return NextResponse.json(
        { error: 'Workflow not found' },
        { status: 404 }
      );
    }

    if (workflow.status !== 'deployed') {
      return NextResponse.json(
        { error: 'Workflow must be deployed before running' },
        { status: 400 }
      );
    }

    const startTime = Date.now();

    // Create run record
    const [run] = await db
      .insert(workflowRuns)
      .values({
        workflowId: workflow.id,
        userId,
        status: 'running',
        trigger: 'manual',
        startedAt: new Date(),
      })
      .returning();

    try {
      // Trigger the job on Northflank
      const client = createNorthflankClient();
      const result = await client.triggerJob(
        workflow.northflankProjectId!,
        workflow.northflankServiceId!
      );

      const duration = Date.now() - startTime;

      // Update run as success
      await db
        .update(workflowRuns)
        .set({
          status: 'success',
          output: JSON.stringify(result),
          duration,
          completedAt: new Date(),
        })
        .where(eq(workflowRuns.id, run.id));

      // Update workflow lastRunAt
      await db
        .update(workflows)
        .set({
          lastRunAt: new Date(),
        })
        .where(eq(workflows.id, workflow.id));

      // Log success
      await db.insert(logs).values({
        workflowId: workflow.id,
        runId: run.id,
        userId,
        level: 'info',
        message: `Workflow executed successfully (${duration}ms)`,
      });

      return NextResponse.json({ run, result });
    } catch (error) {
      const duration = Date.now() - startTime;
      const errorMessage = error instanceof Error ? error.message : String(error);

      // Update run as failed
      await db
        .update(workflowRuns)
        .set({
          status: 'failed',
          errorMessage,
          duration,
          completedAt: new Date(),
        })
        .where(eq(workflowRuns.id, run.id));

      // Log error
      await db.insert(logs).values({
        workflowId: workflow.id,
        runId: run.id,
        userId,
        level: 'error',
        message: `Workflow execution failed: ${errorMessage}`,
      });

      throw error;
    }
  } catch (error) {
    console.error('Error running workflow:', error);
    return NextResponse.json(
      { error: 'Failed to run workflow' },
      { status: 500 }
    );
  }
}

