import { NextResponse } from 'next/server';
import { db } from '@/db';
import { logs } from '@/db/schema';
import { eq, and, desc } from 'drizzle-orm';

export async function GET(req: Request) {
  try {
    const userId = req.headers.get('x-user-id') || 'demo-user';
    const { searchParams } = new URL(req.url);
    
    const workflowId = searchParams.get('workflowId');
    const deploymentId = searchParams.get('deploymentId');
    const runId = searchParams.get('runId');
    const level = searchParams.get('level');
    const limit = parseInt(searchParams.get('limit') || '100');

    let query = db.select().from(logs).where(eq(logs.userId, userId));

    if (workflowId) {
      query = query.where(eq(logs.workflowId, workflowId)) as any;
    }
    if (deploymentId) {
      query = query.where(eq(logs.deploymentId, parseInt(deploymentId))) as any;
    }
    if (runId) {
      query = query.where(eq(logs.runId, parseInt(runId))) as any;
    }
    if (level) {
      query = query.where(eq(logs.level, level)) as any;
    }

    const result = await query
      .orderBy(desc(logs.timestamp))
      .limit(limit);

    return NextResponse.json({ logs: result });
  } catch (error) {
    console.error('Error fetching logs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch logs' },
      { status: 500 }
    );
  }
}

