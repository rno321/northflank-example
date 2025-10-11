# Quick Setup Guide

This guide will help you get the Northflank Coding Agent up and running in minutes.

## Prerequisites

Before you begin, make sure you have:

- ✅ Node.js 18 or higher installed
- ✅ A PostgreSQL database (we recommend [Neon](https://neon.tech) for free hosting)
- ✅ An Anthropic API key ([get one here](https://console.anthropic.com))
- ✅ A Northflank account and API token ([sign up here](https://northflank.com))

## Step-by-Step Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Your Database

#### Option A: Using Neon (Recommended)

1. Go to [Neon](https://neon.tech) and sign up for free
2. Create a new project
3. Copy your connection string

#### Option B: Local PostgreSQL

```bash
# macOS with Homebrew
brew install postgresql
brew services start postgresql

# Create a database
createdb northflank_agent
```

### 3. Configure Environment Variables

Copy the example file and fill in your values:

```bash
cp .env.example .env.local
```

Then edit `.env.local` with your actual values:

```env
# Database - Replace with your actual connection string
DATABASE_URL=postgresql://username:password@host:5432/database

# Anthropic API - Get your key from https://console.anthropic.com
ANTHROPIC_API_KEY=sk-ant-your-key-here

# Northflank API - Get your token from https://app.northflank.com/settings/api
NORTHFLANK_API_TOKEN=nf_your-token-here

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate-a-random-secret-here

# Environment
NODE_ENV=development
```

### 4. Generate NextAuth Secret

Run this command to generate a secure secret:

```bash
openssl rand -base64 32
```

Copy the output and use it as your `NEXTAUTH_SECRET`.

### 5. Initialize the Database

Push the database schema:

```bash
npm run db:push
```

This will create all the necessary tables in your database.

### 6. Start the Development Server

```bash
npm run dev
```

The app will be available at [http://localhost:3000](http://localhost:3000)

## First Steps

### 1. Explore the Landing Page

Open [http://localhost:3000](http://localhost:3000) to see the homepage.

### 2. Try the AI Agent

1. Click "Try AI Agent" or navigate to [http://localhost:3000/agent](http://localhost:3000/agent)
2. Ask the AI to create a workflow:
   - "Create a TypeScript workflow that logs 'Hello World'"
   - "Generate a Python script that sends an email"
   - "Help me create a scheduled job"

### 3. Create Your First Workflow

1. Go to the Dashboard: [http://localhost:3000/dashboard](http://localhost:3000/dashboard)
2. Click "New Workflow"
3. Fill in the details:
   - **Name**: My First Workflow
   - **Language**: TypeScript
   - **Code**: 
   ```typescript
   console.log('Hello from Northflank!');
   console.log('Current time:', new Date().toISOString());
   ```
4. Click "Create"

### 4. Deploy to Northflank

1. Click on your workflow in the dashboard
2. Click the "Deploy" button
3. Wait for the deployment to complete
4. Check the logs to see your workflow running

### 5. Schedule a Workflow

1. After deploying, go to the workflow detail page
2. Set a cron schedule:
   - `*/5 * * * *` for every 5 minutes
   - `0 9 * * *` for daily at 9 AM
   - `0 0 * * 0` for weekly on Sunday
3. Enable the schedule

## Troubleshooting

### Database Connection Issues

**Error**: "Connection refused" or "Connection timeout"

**Solution**: 
- Verify your `DATABASE_URL` is correct
- If using Neon, make sure SSL is enabled in the connection string
- Test the connection using `psql` or a database client

### Northflank API Errors

**Error**: "Unauthorized" or "Invalid API token"

**Solution**:
- Go to [Northflank Settings > API](https://app.northflank.com/settings/api)
- Create a new API token with full permissions
- Update `NORTHFLANK_API_TOKEN` in `.env.local`
- Restart your dev server

### Anthropic API Errors

**Error**: "Invalid API key" or "Rate limit exceeded"

**Solution**:
- Verify your API key at [Anthropic Console](https://console.anthropic.com)
- Check your usage quota
- Make sure the key has the correct format: `sk-ant-...`

### Port Already in Use

**Error**: "Port 3000 is already in use"

**Solution**:
```bash
# Find and kill the process using port 3000
lsof -ti:3000 | xargs kill -9

# Or use a different port
PORT=3001 npm run dev
```

## Development Tools

### View Database with Drizzle Studio

```bash
npm run db:studio
```

Opens a web interface at [http://localhost:4983](http://localhost:4983) to view and edit your database.

### Check for Linting Issues

```bash
npm run lint
```

### Build for Production

```bash
npm run build
npm start
```

## Next Steps

- Read the [full README](./README.md) for detailed documentation
- Explore the [API routes](./src/app/api) to understand the backend
- Customize the UI in [components](./src/components) and [app](./src/app)
- Add more languages and features

## Getting Help

If you run into issues:

1. Check this guide and the main README
2. Look for error messages in the console
3. Review the [Northflank docs](https://northflank.com/docs)
4. Check the [Anthropic API docs](https://docs.anthropic.com)

## Production Deployment

Ready to deploy? See the [Production Deployment](./README.md#production-deployment) section in the main README.

---

**Happy coding! 🚀**

