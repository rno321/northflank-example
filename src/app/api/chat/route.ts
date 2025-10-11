import { createAnthropic } from '@ai-sdk/anthropic';
import { streamText } from 'ai';
import { z } from 'zod';

const anthropic = createAnthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

// Define tools for the coding agent
const tools = {
  createWorkflow: {
    description: 'Create a new workflow with code that will be deployed to Northflank',
    parameters: z.object({
      name: z.string().describe('Name of the workflow'),
      description: z.string().describe('Description of what the workflow does'),
      code: z.string().describe('The code to deploy'),
      language: z.enum(['typescript', 'javascript', 'python', 'go']).describe('Programming language'),
      schedule: z.string().optional().describe('Optional cron expression for scheduling (e.g., "0 0 * * *")'),
    }),
  },
  generateDockerfile: {
    description: 'Generate a Dockerfile for the given code and language',
    parameters: z.object({
      language: z.enum(['typescript', 'javascript', 'python', 'go']).describe('Programming language'),
      hasPackageJson: z.boolean().optional().describe('Whether the code has a package.json'),
      hasPipRequirements: z.boolean().optional().describe('Whether the code has requirements.txt'),
    }),
  },
  explainCode: {
    description: 'Explain how a piece of code works',
    parameters: z.object({
      code: z.string().describe('The code to explain'),
    }),
  },
  suggestImprovements: {
    description: 'Suggest improvements for existing code',
    parameters: z.object({
      code: z.string().describe('The code to improve'),
      focus: z.enum(['performance', 'security', 'readability', 'all']).describe('Area to focus on'),
    }),
  },
};

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    const result = await streamText({
      model: anthropic('claude-sonnet-4-20250514'),
      messages,
      system: `You are an expert coding agent that helps users create, deploy, and manage code workflows.

Your capabilities:
- Create TypeScript, JavaScript, Python, or Go workflows
- Generate Dockerfiles for deployment
- Help with code explanations and improvements
- Assist with cron scheduling expressions
- Provide deployment guidance for Northflank

When creating workflows:
1. Always include clear, production-ready code
2. Add error handling and logging
3. Use environment variables for configuration
4. Follow best practices for the language
5. Generate appropriate Dockerfile if needed

For scheduling:
- Use standard cron syntax (minute hour day month weekday)
- Examples: "0 0 * * *" (daily at midnight), "*/5 * * * *" (every 5 minutes)
- Always validate cron expressions

Be helpful, concise, and provide actionable code examples.`,
      tools,
      temperature: 0.7,
      maxTokens: 4096,
    });

    return result.toDataStreamResponse();
  } catch (error) {
    console.error('Chat API error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to process chat request' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

