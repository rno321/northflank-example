import { NextResponse } from 'next/server';
import { db } from '@/db';
import { workflows } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { generateId } from '@/lib/utils';

export async function GET(req: Request) {
  try {
    // In production, get userId from session
    const userId = req.headers.get('x-user-id') || 'demo-user';

    const allWorkflows = await db
      .select()
      .from(workflows)
      .where(eq(workflows.userId, userId))
      .orderBy(workflows.createdAt);

    return NextResponse.json({ workflows: allWorkflows });
  } catch (error) {
    console.error('Error fetching workflows:', error);
    return NextResponse.json(
      { error: 'Failed to fetch workflows' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const userId = req.headers.get('x-user-id') || 'demo-user';
    const body = await req.json();

    const { name, description, code, language, schedule } = body;

    if (!name || !code || !language) {
      return NextResponse.json(
        { error: 'Name, code, and language are required' },
        { status: 400 }
      );
    }

    const workflowId = generateId();

    const [workflow] = await db
      .insert(workflows)
      .values({
        id: workflowId,
        userId,
        name,
        description: description || '',
        code,
        language,
        schedule: schedule || null,
        status: 'draft',
        enabled: false,
      })
      .returning();

    return NextResponse.json({ workflow }, { status: 201 });
  } catch (error) {
    console.error('Error creating workflow:', error);
    return NextResponse.json(
      { error: 'Failed to create workflow' },
      { status: 500 }
    );
  }
}

