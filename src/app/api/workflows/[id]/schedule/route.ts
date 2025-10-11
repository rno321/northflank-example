import { NextResponse } from 'next/server';
import { db } from '@/db';
import { workflows } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { createSchedule, disableSchedule } from '@/lib/scheduler';
import { validateCronExpression } from '@/lib/utils';

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const userId = req.headers.get('x-user-id') || 'demo-user';
    const { id } = params;
    const body = await req.json();

    const { cronExpression, timezone = 'UTC' } = body;

    if (!cronExpression || !validateCronExpression(cronExpression)) {
      return NextResponse.json(
        { error: 'Valid cron expression is required' },
        { status: 400 }
      );
    }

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
        { error: 'Workflow must be deployed before scheduling' },
        { status: 400 }
      );
    }

    // Create or update schedule on Northflank
    await createSchedule(workflow.id, userId, cronExpression, timezone);

    return NextResponse.json({ 
      success: true,
      message: 'Cron job created on Northflank'
    });
  } catch (error) {
    console.error('Error scheduling workflow:', error);
    return NextResponse.json(
      { error: 'Failed to schedule workflow' },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    // Disable schedule on Northflank
    await disableSchedule(workflow.id);

    return NextResponse.json({ 
      success: true,
      message: 'Schedule disabled'
    });
  } catch (error) {
    console.error('Error disabling schedule:', error);
    return NextResponse.json(
      { error: 'Failed to disable schedule' },
      { status: 500 }
    );
  }
}

