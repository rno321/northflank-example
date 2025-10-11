# Architecture Overview

## System Design

### Key Architectural Decision: Using Northflank's Native Scheduling

**Important**: This application uses **Northflank's native cron job scheduling** instead of implementing a custom scheduler. This is a much better approach because:

✅ **Managed by Northflank** - No need to keep our app running continuously  
✅ **More Reliable** - Distributed, battle-tested infrastructure  
✅ **Better Resource Management** - Jobs run only when needed  
✅ **Simpler Architecture** - Less code to maintain  
✅ **Scalable** - Northflank handles the scheduling infrastructure  

## How Scheduling Works

### 1. User Creates a Workflow
```
User -> Dashboard -> API -> Database
                          -> Workflow saved as "draft"
```

### 2. User Deploys the Workflow
```
User clicks "Deploy"
  ↓
API receives deploy request
  ↓
Northflank API Client:
  - Creates/finds project
  - Creates/updates service
  - Generates Dockerfile
  - Triggers build
  ↓
Workflow status -> "deployed"
```

### 3. User Sets a Schedule
```
User enters cron expression (e.g., "0 9 * * *")
  ↓
API validates cron expression
  ↓
Northflank API Client:
  - Creates a Northflank Cron Job
  - Configures with user's schedule
  - Links to workflow code
  ↓
Database records:
  - Schedule details
  - Northflank job ID
  - Next run time (for display)
  ↓
Workflow is now scheduled!
```

### 4. Scheduled Execution
```
Northflank's scheduler (NOT our app):
  - Monitors all cron jobs
  - Triggers at scheduled time
  - Runs the workflow code
  - Captures logs
  ↓
Our app (webhook/polling):
  - Fetches execution results
  - Updates run history
  - Displays logs
```

## Component Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Browser/Client                     │
│  (React Components, Next.js Pages)                  │
└─────────────────────────────────────────────────────┘
                          │
                          │ HTTP/REST
                          ↓
┌─────────────────────────────────────────────────────┐
│              Next.js API Routes                      │
│  - /api/workflows                                    │
│  - /api/deployments                                  │
│  - /api/chat (AI Agent)                             │
│  - /api/logs                                         │
└─────────────────────────────────────────────────────┘
                          │
            ┌─────────────┴─────────────┐
            │                           │
            ↓                           ↓
┌────────────────────┐      ┌──────────────────────┐
│  Database Layer    │      │  External Services   │
│  (PostgreSQL)      │      │                      │
│  - Drizzle ORM     │      │  - Northflank API    │
│  - Schema          │      │  - Anthropic API     │
└────────────────────┘      └──────────────────────┘
```

## Data Flow Examples

### Creating and Deploying a Workflow

```typescript
// 1. User creates workflow via UI or AI agent
POST /api/workflows
{
  name: "Daily Report",
  code: "console.log('Report')",
  language: "typescript"
}
↓
// Saved to database as "draft"

// 2. User clicks "Deploy"
POST /api/workflows/{id}/deploy
↓
// a) Create Northflank project (if needed)
northflankClient.createProject({
  name: "workflow-xyz",
  region: "europe-west"
})
↓
// b) Generate Dockerfile based on language
generateDockerfile(language, code)
↓
// c) Create/update service on Northflank
northflankClient.createCombinedService({
  projectId: "...",
  name: "daily-report",
  dockerfile: "..."
})
↓
// d) Update database
status = "deployed"
northflankProjectId = "..."
northflankServiceId = "..."
```

### Scheduling a Workflow

```typescript
// User sets schedule
POST /api/workflows/{id}/schedule
{
  cronExpression: "0 9 * * *",  // Daily at 9 AM
  timezone: "UTC"
}
↓
// Create Northflank Cron Job
northflankClient.createCronJob(
  projectId,
  "daily-report-cron",
  "0 9 * * *",
  workflowCode
)
↓
// Save to database
schedules.insert({
  workflowId: "...",
  cronExpression: "0 9 * * *",
  timezone: "UTC",
  enabled: true,
  nextRunAt: calculateNextRun() // For display only
})
↓
// Done! Northflank handles execution
```

### AI Chat for Code Generation

```typescript
// User sends message to AI
POST /api/chat
{
  messages: [
    { role: "user", content: "Create a TypeScript workflow..." }
  ]
}
↓
// Vercel AI SDK processes
streamText({
  model: anthropic('claude-sonnet-4'),
  messages: messages,
  tools: {
    createWorkflow: { ... },
    generateDockerfile: { ... }
  }
})
↓
// AI can call tools
toolCall: createWorkflow({
  name: "My Workflow",
  code: "...",
  language: "typescript"
})
↓
// Returns streaming response to user
```

## Database Schema

### Key Tables and Relationships

```
users
  ├─ workflows (1:N)
  │    ├─ deployments (1:N)
  │    ├─ workflowRuns (1:N)
  │    ├─ schedules (1:1)
  │    └─ logs (1:N)
  └─ logs (1:N)
```

### Why This Schema?

- **workflows**: Core entity, stores code and Northflank references
- **deployments**: Tracks deployment history (useful for rollbacks)
- **workflowRuns**: Records every execution (manual, scheduled, webhook)
- **schedules**: Stores schedule config (mainly for UI display)
- **logs**: Comprehensive logging across all operations

## Why Not Build Our Own Scheduler?

### Problems with Custom Scheduler

❌ **Requires Always-On Process** - Next.js app must run 24/7  
❌ **Single Point of Failure** - If app crashes, no executions  
❌ **Resource Intensive** - Polling every minute wastes resources  
❌ **Scaling Issues** - Multiple instances cause duplicate runs  
❌ **Complex State Management** - Distributed locking needed  

### Benefits of Northflank Scheduling

✅ **Infrastructure Managed** - Northflank handles everything  
✅ **Highly Available** - Built-in redundancy and failover  
✅ **Cost Effective** - Only pay for execution time  
✅ **Simple Code** - Just API calls, no scheduler logic  
✅ **Battle Tested** - Production-grade reliability  

## Deployment Strategy

### Development
```bash
npm run dev
# Next.js runs locally
# Database: Local PostgreSQL or Neon
# Deployments: Go to Northflank staging
```

### Production
```bash
npm run build && npm start
# Next.js deployed to Vercel/Northflank
# Database: Neon serverless PostgreSQL
# Deployments: Go to Northflank production
```

## Security Architecture

### API Security
- Middleware validates user authentication
- User ID extracted from session/JWT
- All queries filtered by user ID
- Northflank API token server-side only

### Database Security
- Foreign key constraints
- Cascade deletes for cleanup
- Connection pooling
- Prepared statements (SQL injection protection)

### Environment Variables
- Never exposed to client
- Required for API keys
- Validated on startup

## Performance Considerations

### Database Queries
- Indexes on frequently queried columns
- Joins minimized where possible
- Pagination for large result sets

### API Routes
- Serverless functions (auto-scaling)
- Stateless design
- Error handling at every level

### Frontend
- React Server Components where possible
- Client-side state for interactivity
- Optimistic updates for better UX

## Monitoring & Observability

### Built-in Logging
- Database logs table
- Structured metadata
- Searchable by workflow/deployment/run
- Multiple log levels

### What to Monitor
- Northflank API rate limits
- Database connection pool
- API response times
- Deployment success rates
- Workflow execution success rates

## Scalability Path

### Current: Single-User/Small Teams
- Serverless Next.js
- Neon serverless PostgreSQL
- Northflank handles scheduling

### Future: Multi-Tenant SaaS
- Add tenant isolation
- Implement rate limiting per user
- Redis for caching
- Queue for deployments (Bull/BullMQ)
- Webhook receivers for Northflank events

## Alternative Architectures Considered

### Option 1: Custom Scheduler (Not Chosen)
```
Next.js App
  ↓
Background Process polls database every minute
  ↓
Checks for due workflows
  ↓
Executes via Northflank API

❌ Complex, requires always-on process
```

### Option 2: External Queue (Overkill for MVP)
```
User schedules workflow
  ↓
Add to Redis/SQS queue
  ↓
Worker processes queue
  ↓
Executes via Northflank API

❌ Extra infrastructure, more complexity
```

### Option 3: Northflank Native (Chosen ✅)
```
User schedules workflow
  ↓
Create Northflank cron job
  ↓
Northflank handles everything

✅ Simple, reliable, scalable
```

## Tech Stack Rationale

| Technology | Why? |
|------------|------|
| **Next.js 14** | Full-stack framework, great DX, serverless |
| **PostgreSQL** | Reliable, ACID, great for relational data |
| **Drizzle ORM** | Type-safe, lightweight, easy migrations |
| **Northflank** | Container platform with cron support |
| **Anthropic Claude** | Best code generation, tool calling |
| **Vercel AI SDK** | Streaming, tool calls, framework-agnostic |
| **TailwindCSS** | Fast styling, great defaults |
| **Radix UI** | Accessible, composable, headless |

## Future Enhancements

### Short Term
- [ ] Webhook triggers for workflows
- [ ] Environment variable management UI
- [ ] Workflow templates library
- [ ] Better error notifications

### Long Term
- [ ] Team collaboration features
- [ ] Workflow versioning
- [ ] Custom Docker images
- [ ] Advanced monitoring dashboard
- [ ] Integration marketplace

---

## Summary

This architecture prioritizes **simplicity and reliability** by leveraging Northflank's native features rather than reimplementing infrastructure. The result is a clean, maintainable codebase that scales naturally with Northflank's infrastructure.

Key principle: **Use managed services for infrastructure concerns, focus on product features.**

