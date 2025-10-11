import { NextResponse } from 'next/server';
import { db } from '@/db';
import { workflows, deployments, logs } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { createNorthflankClient } from '@/lib/northflank';
import { generateId } from '@/lib/utils';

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

    // Create deployment record
    const [deployment] = await db
      .insert(deployments)
      .values({
        workflowId: workflow.id,
        userId,
        status: 'pending',
      })
      .returning();

    // Log deployment start
    await db.insert(logs).values({
      workflowId: workflow.id,
      deploymentId: deployment.id,
      userId,
      level: 'info',
      message: 'Deployment started',
    });

    try {
      const client = createNorthflankClient();

      // Create project if it doesn't exist
      let projectId = workflow.northflankProjectId;
      if (!projectId) {
        const project = await client.createProject({
          name: `workflow-${workflow.id}`,
          description: workflow.description || workflow.name,
        });
        projectId = project.data.id;

        await db
          .update(workflows)
          .set({ northflankProjectId: projectId })
          .where(eq(workflows.id, workflow.id));
      }

      // Create or update service
      let serviceId = workflow.northflankServiceId;
      if (!serviceId) {
        const service = await client.createCombinedService({
          projectId,
          name: workflow.name.toLowerCase().replace(/\s+/g, '-'),
          dockerfile: generateDockerfile(workflow.language, workflow.code),
          port: 3000,
        });
        serviceId = service.data.id;

        await db
          .update(workflows)
          .set({ northflankServiceId: serviceId })
          .where(eq(workflows.id, workflow.id));
      }

      // Deploy the code
      const result = await client.deployService(projectId, serviceId, workflow.code);

      // Update deployment
      await db
        .update(deployments)
        .set({
          status: 'building',
          northflankBuildId: result.buildId,
          northflankDeploymentId: result.deploymentId,
        })
        .where(eq(deployments.id, deployment.id));

      // Update workflow
      await db
        .update(workflows)
        .set({
          status: 'deployed',
          lastDeployedAt: new Date(),
        })
        .where(eq(workflows.id, workflow.id));

      // Log success
      await db.insert(logs).values({
        workflowId: workflow.id,
        deploymentId: deployment.id,
        userId,
        level: 'info',
        message: 'Deployment successful',
        metadata: { buildId: result.buildId },
      });

      return NextResponse.json({
        deployment,
        buildId: result.buildId,
        deploymentId: result.deploymentId,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);

      // Update deployment as failed
      await db
        .update(deployments)
        .set({
          status: 'failed',
          errorMessage,
          completedAt: new Date(),
        })
        .where(eq(deployments.id, deployment.id));

      // Log error
      await db.insert(logs).values({
        workflowId: workflow.id,
        deploymentId: deployment.id,
        userId,
        level: 'error',
        message: `Deployment failed: ${errorMessage}`,
      });

      throw error;
    }
  } catch (error) {
    console.error('Error deploying workflow:', error);
    return NextResponse.json(
      { error: 'Failed to deploy workflow' },
      { status: 500 }
    );
  }
}

function generateDockerfile(language: string, code: string): string {
  switch (language) {
    case 'typescript':
    case 'javascript':
      return `FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
${language === 'typescript' ? 'RUN npm run build\n' : ''}
CMD ["node", "${language === 'typescript' ? 'dist/index.js' : 'index.js'}"]`;

    case 'python':
      return `FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["python", "main.py"]`;

    case 'go':
      return `FROM golang:1.21-alpine AS builder
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN go build -o main .

FROM alpine:latest
WORKDIR /root/
COPY --from=builder /app/main .
CMD ["./main"]`;

    default:
      return `FROM node:18-alpine
WORKDIR /app
COPY . .
CMD ["node", "index.js"]`;
  }
}

