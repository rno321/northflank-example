import { NextResponse } from 'next/server';
import { db } from '@/db';
import { workflowRuns, workflows } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';

export async function GET(req: Request) {
  try {
    const userId = req.headers.get('x-user-id') || 'demo-user';
    const { searchParams } = new URL(req.url);
    const workflowId = searchParams.get('workflowId');

    let query = db
      .select({
        run: workflowRuns,
        workflow: workflows,
      })
      .from(workflowRuns)
      .innerJoin(workflows, eq(workflowRuns.workflowId, workflows.id))
      .where(eq(workflowRuns.userId, userId));

    if (workflowId) {
      query = query.where(eq(workflowRuns.workflowId, workflowId)) as any;
    }

    const result = await query.orderBy(desc(workflowRuns.startedAt)).limit(50);

    return NextResponse.json({ runs: result });
  } catch (error) {
    console.error('Error fetching runs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch runs' },
      { status: 500 }
    );
  }
}

