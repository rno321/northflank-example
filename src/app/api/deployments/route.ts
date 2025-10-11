import { NextResponse } from 'next/server';
import { db } from '@/db';
import { deployments, workflows } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';

export async function GET(req: Request) {
  try {
    const userId = req.headers.get('x-user-id') || 'demo-user';
    const { searchParams } = new URL(req.url);
    const workflowId = searchParams.get('workflowId');

    let query = db
      .select({
        deployment: deployments,
        workflow: workflows,
      })
      .from(deployments)
      .innerJoin(workflows, eq(deployments.workflowId, workflows.id))
      .where(eq(deployments.userId, userId));

    if (workflowId) {
      query = query.where(eq(deployments.workflowId, workflowId)) as any;
    }

    const result = await query.orderBy(desc(deployments.createdAt)).limit(50);

    return NextResponse.json({ deployments: result });
  } catch (error) {
    console.error('Error fetching deployments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch deployments' },
      { status: 500 }
    );
  }
}

