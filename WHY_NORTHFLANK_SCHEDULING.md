# Why We Use Northflank's Native Scheduling

## The Question

> "Wait, doesn't Northflank offer scheduling?"

**Yes!** And that's exactly what we use. This document explains why and how.

## The Right Architecture ✅

```
User sets schedule in our app
         ↓
API calls Northflank API
         ↓
Creates a Northflank Cron Job
         ↓
Northflank executes on schedule
         ↓
We fetch and display results
```

**Benefits:**
- ✅ No custom scheduler needed
- ✅ App doesn't need to run 24/7
- ✅ Leverages Northflank's infrastructure
- ✅ More reliable and scalable
- ✅ Simpler codebase

## The Wrong Architecture ❌

```
Next.js app runs continuously
         ↓
Background process polls DB every minute
         ↓
Checks for workflows due to run
         ↓
Calls Northflank API to execute
         ↓
Records results
```

**Problems:**
- ❌ Requires always-on process
- ❌ Single point of failure
- ❌ Wastes resources polling
- ❌ Complex state management
- ❌ Scaling issues (duplicate runs)
- ❌ More code to maintain

## What We Actually Built

### Initial Implementation (Overcomplicated)
I initially built a custom scheduler (`WorkflowScheduler` class) that:
- Ran a background interval checking every minute
- Queried the database for workflows due to run
- Triggered them via Northflank API
- Managed state in our database

### Improved Implementation (Current)
After realizing Northflank has native scheduling, I simplified to:
- Helper functions that create Northflank Cron Jobs
- Database records for UI display only
- No background processes
- Northflank handles all execution

## Code Comparison

### Before (Overcomplicated)
```typescript
export class WorkflowScheduler {
  private intervalId: NodeJS.Timeout | null = null;
  
  start() {
    this.intervalId = setInterval(() => {
      this.checkAndRunScheduledWorkflows();
    }, 60000);
  }
  
  private async checkAndRunScheduledWorkflows() {
    // Poll database
    // Check if due
    // Trigger on Northflank
    // Update state
  }
}

// Need to start this somewhere!
const scheduler = getScheduler();
scheduler.start();
```

### After (Simple)
```typescript
export async function createSchedule(
  workflowId: string,
  userId: string,
  cronExpression: string,
  timezone: string = 'UTC'
): Promise<void> {
  // Just create a Northflank cron job!
  const client = createNorthflankClient();
  const cronJob = await client.createCronJob(
    projectId,
    name,
    cronExpression,
    code
  );
  
  // Save reference in DB for display
  await db.insert(schedules).values({...});
}

// That's it! No background process needed.
```

## How Northflank Cron Jobs Work

### Creating a Cron Job
```typescript
const cronJob = await northflankClient.createCronJob(
  projectId,           // Your Northflank project
  'my-job',           // Job name
  '0 9 * * *',        // Cron expression (daily at 9 AM)
  workflowCode        // The code to run
);
```

Northflank creates a containerized job that:
1. Runs on the specified schedule
2. Executes your code in an isolated container
3. Captures logs and output
4. Handles retries and error handling
5. Scales automatically

### Fetching Results
```typescript
// Get job run history
const runs = await northflankClient.getJobRuns(projectId, jobId);

// Get logs for a specific run
const logs = await northflankClient.getBuildLogs(projectId, jobId, runId);
```

## Our App's Role

### What Our App Does
1. **User Interface** - Nice UI for creating/managing workflows
2. **API Layer** - Simplifies Northflank API interactions
3. **Database** - Stores workflow metadata and references
4. **AI Agent** - Helps generate code
5. **Monitoring** - Displays logs and execution history

### What Our App Doesn't Do
- ❌ Run a scheduler
- ❌ Poll for due workflows
- ❌ Execute workflows directly
- ❌ Manage cron state

## Benefits Recap

### Developer Experience
- 🎯 **Simpler Code** - Less to maintain and debug
- 📦 **Smaller Bundle** - No scheduler logic
- 🧪 **Easier Testing** - No background processes to mock
- 📖 **Better Documentation** - Clear separation of concerns

### Production Benefits
- 🚀 **More Reliable** - Northflank's battle-tested infrastructure
- 💰 **Cost Effective** - Pay only for execution time
- 📈 **Scalable** - No bottlenecks from our scheduler
- 🔒 **Secure** - Jobs run in isolated containers
- 🔄 **Redundant** - Northflank handles failover

### Operational Benefits
- 🛠️ **Zero Maintenance** - Northflank handles infrastructure
- 📊 **Better Monitoring** - Built into Northflank
- 🔔 **Native Alerting** - Can use Northflank's alerts
- 🌍 **Global** - Runs in Northflank's regions

## When Would You Build a Custom Scheduler?

You might consider a custom scheduler if:

1. **No Native Scheduling** - Platform doesn't support cron
2. **Complex Logic** - Need conditional scheduling, dependencies
3. **Different Platform** - Not deploying to a platform with scheduling
4. **Tight Integration** - Need scheduler deeply integrated with app logic

But in our case, Northflank has excellent native support, so we use it!

## Migration Path (If You Started with Custom)

If you already built a custom scheduler and want to migrate:

1. **Deploy workflows** to Northflank as usual
2. **Create cron jobs** using `createSchedule()` instead of starting scheduler
3. **Remove background process** - No more `scheduler.start()`
4. **Update UI** - Show schedules from database (reference only)
5. **Clean up** - Remove old scheduler code

## Example: Full Flow

```typescript
// 1. User creates workflow in UI
POST /api/workflows
{
  name: "Daily Backup",
  code: "await backupDatabase()",
  language: "typescript"
}

// 2. User deploys
POST /api/workflows/{id}/deploy
// Creates Northflank service

// 3. User schedules
POST /api/workflows/{id}/schedule
{
  cronExpression: "0 2 * * *",  // 2 AM daily
  timezone: "UTC"
}

// Behind the scenes:
async function scheduleWorkflow() {
  // Create Northflank cron job
  const job = await northflank.createCronJob(
    projectId,
    'daily-backup-cron',
    '0 2 * * *',
    workflowCode
  );
  
  // Save reference
  await db.insert(schedules).values({
    workflowId: 'xyz',
    cronExpression: '0 2 * * *',
    northflankJobId: job.id
  });
  
  // Done! Northflank will execute at 2 AM daily
}

// 4. View results in dashboard
GET /api/runs?workflowId=xyz
// Fetches run history from Northflank
```

## Conclusion

**Use the platform's native features whenever possible.**

Northflank provides production-grade cron scheduling, so we use it. This gives us:
- Better reliability
- Less code to maintain
- Lower operational overhead
- More time to focus on product features

Don't reinvent the wheel when the platform gives you a great wheel! 🎯

## References

- [Northflank Cron Jobs Documentation](https://northflank.com/docs/v1/application/jobs/cron-jobs)
- [Our Architecture Doc](./ARCHITECTURE.md)
- [Scheduler Implementation](./src/lib/scheduler.ts)

---

**TL;DR**: We use Northflank's native cron jobs instead of building a custom scheduler. It's simpler, more reliable, and lets us focus on building features instead of infrastructure.

