# Northflank Coding Agent

An AI-powered coding agent platform that helps you create, deploy, and schedule code workflows with automatic deployment to Northflank.

## Features

- 🤖 **AI Coding Agent** - Chat with Claude AI to create workflows in TypeScript, JavaScript, Python, or Go
- 🚀 **One-Click Deployment** - Automatically containerize and deploy code to Northflank
- ⏰ **Scheduled Jobs** - Set up cron schedules using Northflank's native cron jobs
- 📊 **Dashboard** - Monitor workflows, deployments, and execution logs
- 🔄 **Real-time Logs** - Track deployments and workflow executions
- 🎯 **Workflow Management** - Create, edit, deploy, and run workflows from a unified interface

## Tech Stack

- **Frontend**: Next.js 14, React, TailwindCSS, Radix UI
- **Backend**: Next.js API Routes, Drizzle ORM, PostgreSQL
- **AI**: Vercel AI SDK, Anthropic Claude Code SDK
- **Deployment**: Northflank API
- **Database**: PostgreSQL (Neon)

## Getting Started

### Prerequisites

- Node.js 18+ installed
- PostgreSQL database (we recommend [Neon](https://neon.tech))
- Anthropic API key
- Northflank account and API token

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd northflank-example
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:

Copy the example file and add your values:

```bash
cp .env.example .env.local
```

Then edit `.env.local` with your actual credentials. See [ENV_SETUP_GUIDE.md](./ENV_SETUP_GUIDE.md) for detailed instructions on where to get each value:

- **DATABASE_URL** - Get from [Neon](https://neon.tech) (free)
- **ANTHROPIC_API_KEY** - Get from [Anthropic Console](https://console.anthropic.com)
- **NORTHFLANK_API_TOKEN** - Get from [Northflank Settings](https://app.northflank.com/settings/api)
- **NEXTAUTH_SECRET** - Generate with `openssl rand -base64 32`

4. Set up the database:
```bash
npm run db:push
```

5. Start the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
src/
├── app/                      # Next.js app directory
│   ├── api/                  # API routes
│   │   ├── chat/            # AI agent chat endpoint
│   │   ├── workflows/       # Workflow CRUD operations
│   │   ├── deployments/     # Deployment history
│   │   ├── runs/            # Workflow execution history
│   │   └── logs/            # System logs
│   ├── dashboard/           # Dashboard UI
│   ├── agent/               # AI agent chat interface
│   ├── logs/                # Logs and monitoring UI
│   ├── workflows/           # Workflow detail pages
│   └── auth/                # Authentication pages
├── components/
│   └── ui/                  # Reusable UI components
├── db/
│   ├── schema.ts            # Database schema
│   └── index.ts             # Database client
└── lib/
    ├── northflank.ts        # Northflank API client
    ├── scheduler.ts         # Workflow scheduler
    ├── utils.ts             # Utility functions
    └── auth.ts              # Authentication utilities
```

## Database Schema

### Tables

- **users** - User accounts
- **workflows** - Code workflows with deployment info
- **deployments** - Deployment history and status
- **workflowRuns** - Execution history
- **logs** - System and workflow logs
- **schedules** - Cron schedules for workflows

## API Routes

### Workflows
- `GET /api/workflows` - List all workflows
- `POST /api/workflows` - Create a new workflow
- `GET /api/workflows/[id]` - Get workflow details
- `PATCH /api/workflows/[id]` - Update workflow
- `DELETE /api/workflows/[id]` - Delete workflow
- `POST /api/workflows/[id]/deploy` - Deploy workflow to Northflank
- `POST /api/workflows/[id]/run` - Execute workflow manually
- `POST /api/workflows/[id]/schedule` - Set up cron schedule
- `DELETE /api/workflows/[id]/schedule` - Remove schedule

### Monitoring
- `GET /api/deployments` - Get deployment history
- `GET /api/runs` - Get workflow execution history
- `GET /api/logs` - Get system logs

### AI Agent
- `POST /api/chat` - Chat with AI coding agent

## Usage

### Creating a Workflow with AI

1. Go to the AI Agent page
2. Describe what you want to build:
   - "Create a TypeScript workflow that sends daily reports"
   - "Generate a Python script for data processing"
   - "Help me create a scheduled job that backs up data"
3. The AI will help you write production-ready code
4. Save the workflow and deploy it

### Deploying a Workflow

1. Create or edit a workflow
2. Click the "Deploy" button
3. The system will:
   - Create a Northflank project (if needed)
   - Generate a Dockerfile
   - Build and deploy your code
   - Set up the service/job on Northflank

### Scheduling a Workflow

1. Deploy your workflow first
2. Go to the workflow detail page
3. Set up a cron schedule:
   - `0 0 * * *` - Daily at midnight
   - `*/5 * * * *` - Every 5 minutes
   - `0 9 * * 1-5` - Weekdays at 9 AM
4. Enable the schedule

**Behind the scenes**: This creates a Northflank Cron Job that runs on Northflank's infrastructure. Your app doesn't need to stay running!

### Monitoring

- **Dashboard** - Overview of all workflows and their status
- **Logs Page** - View system logs, deployments, and runs
- **Workflow Detail** - See execution history and logs for a specific workflow

## Northflank Integration

The app integrates with Northflank's API to:

- Create projects and services
- Deploy code with automatic Dockerization
- Create and trigger cron jobs
- Retrieve build and runtime logs
- Manage service lifecycle (start, stop, restart)

### Northflank API Client

The `NorthflankClient` class provides methods for:

```typescript
// Projects
createProject(params)
getProject(projectId)
deleteProject(projectId)

// Services & Deployments
createCombinedService(params)
deployService(projectId, serviceId, code)
getServiceStatus(projectId, serviceId)

// Jobs
createCronJob(projectId, name, schedule, code)
triggerJob(projectId, jobId)
getJobRuns(projectId, jobId)

// Logs
getBuildLogs(projectId, serviceId, buildId)
getRuntimeLogs(projectId, serviceId)
```

## Scheduler Architecture

**Important**: This application uses **Northflank's native cron job scheduling** rather than implementing a custom scheduler. This is a much better approach because:

✅ **Managed Infrastructure** - Northflank handles all scheduling  
✅ **No Always-On Process** - Your app doesn't need to run 24/7  
✅ **More Reliable** - Battle-tested, distributed scheduling  
✅ **Better Resource Usage** - Jobs run only when needed  
✅ **Simpler Code** - Just API calls, no polling logic  

### How It Works

When you schedule a workflow:

1. The app calls `createSchedule()` which creates a **Northflank Cron Job**
2. Northflank's infrastructure monitors and executes the job on schedule
3. The app fetches execution results and displays them in the dashboard

```typescript
import { createSchedule, disableSchedule } from '@/lib/scheduler';

// Create a cron job on Northflank
await createSchedule(
  workflowId,
  userId,
  '0 9 * * *',  // Daily at 9 AM
  'UTC'
);

// Disable the cron job
await disableSchedule(workflowId);
```

No background processes or polling required! See [ARCHITECTURE.md](./ARCHITECTURE.md) for details.

## Development

### Database Commands

```bash
# Push schema changes to database
npm run db:push

# Open Drizzle Studio to view/edit data
npm run db:studio

# Generate migrations
npm run db:generate
```

### Adding New Features

1. Update the database schema in `src/db/schema.ts`
2. Push changes: `npm run db:push`
3. Create API routes in `src/app/api/`
4. Build UI components in `src/app/` and `src/components/`

## Production Deployment

### Environment Variables

Ensure all environment variables are set in your production environment:
- `DATABASE_URL` - Production database connection string
- `ANTHROPIC_API_KEY` - Anthropic API key
- `NORTHFLANK_API_TOKEN` - Northflank API token
- `NEXTAUTH_URL` - Production URL
- `NEXTAUTH_SECRET` - Strong random secret

### Security Considerations

1. **Authentication**: The demo uses a simplified auth system. In production:
   - Implement proper password hashing
   - Use secure session management
   - Add OAuth providers via NextAuth

2. **API Security**: Add rate limiting and API key validation

3. **Database**: Use connection pooling and prepared statements

4. **Environment Variables**: Never commit `.env` files

### Performance

- Enable database connection pooling
- Implement caching for frequently accessed data
- Use Redis for session storage
- Monitor API rate limits

## Troubleshooting

### Common Issues

**Database connection fails:**
- Check `DATABASE_URL` is correct
- Ensure database is accessible from your network
- Verify SSL settings if using Neon

**Northflank API errors:**
- Verify `NORTHFLANK_API_TOKEN` is valid
- Check API rate limits
- Ensure project/service exists

**AI Agent not responding:**
- Verify `ANTHROPIC_API_KEY` is set
- Check API quota and rate limits
- Review browser console for errors

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
- Create an issue on GitHub
- Check the [Northflank documentation](https://northflank.com/docs)
- Review the [Anthropic API docs](https://docs.anthropic.com)

## Roadmap

- [ ] Multi-language support for more programming languages
- [ ] Workflow templates library
- [ ] Collaboration features (team workspaces)
- [ ] Advanced monitoring and analytics
- [ ] Webhook triggers
- [ ] Custom Docker image support
- [ ] Environment variable management UI
- [ ] Workflow versioning and rollback

