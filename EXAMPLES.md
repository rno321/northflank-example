# Workflow Examples

Here are some example workflows you can create and deploy with the Northflank Coding Agent.

## TypeScript Examples

### 1. Hello World

```typescript
console.log('Hello from Northflank!');
console.log('Workflow executed at:', new Date().toISOString());
```

**Use case**: Basic testing and validation  
**Schedule**: `*/5 * * * *` (every 5 minutes)

---

### 2. Daily Report Generator

```typescript
interface Report {
  date: string;
  metrics: {
    total: number;
    active: number;
    pending: number;
  };
}

async function generateDailyReport(): Promise<Report> {
  const today = new Date().toISOString().split('T')[0];
  
  // Simulate fetching data
  const report: Report = {
    date: today,
    metrics: {
      total: Math.floor(Math.random() * 1000),
      active: Math.floor(Math.random() * 500),
      pending: Math.floor(Math.random() * 100),
    },
  };

  console.log('Daily Report:', JSON.stringify(report, null, 2));
  
  // In production, send this to an email service or Slack
  return report;
}

generateDailyReport().catch(console.error);
```

**Use case**: Daily metrics and reporting  
**Schedule**: `0 9 * * *` (daily at 9 AM)

---

### 3. Health Check Monitor

```typescript
interface HealthCheckResult {
  service: string;
  status: 'healthy' | 'unhealthy';
  responseTime: number;
  timestamp: string;
}

async function checkServiceHealth(url: string, name: string): Promise<HealthCheckResult> {
  const start = Date.now();
  
  try {
    const response = await fetch(url, { method: 'HEAD' });
    const responseTime = Date.now() - start;
    
    return {
      service: name,
      status: response.ok ? 'healthy' : 'unhealthy',
      responseTime,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    return {
      service: name,
      status: 'unhealthy',
      responseTime: Date.now() - start,
      timestamp: new Date().toISOString(),
    };
  }
}

async function main() {
  const services = [
    { name: 'API', url: 'https://api.example.com/health' },
    { name: 'Website', url: 'https://example.com' },
  ];

  const results = await Promise.all(
    services.map(s => checkServiceHealth(s.url, s.name))
  );

  console.log('Health Check Results:', JSON.stringify(results, null, 2));

  const unhealthyServices = results.filter(r => r.status === 'unhealthy');
  if (unhealthyServices.length > 0) {
    console.error('⚠️  Unhealthy services detected!', unhealthyServices);
    // Send alert to Slack, PagerDuty, etc.
  }
}

main().catch(console.error);
```

**Use case**: Monitor service uptime  
**Schedule**: `*/2 * * * *` (every 2 minutes)

---

## Python Examples

### 4. Data Processing Pipeline

```python
import json
from datetime import datetime
from typing import List, Dict

def process_data(data: List[Dict]) -> Dict:
    """Process and aggregate data"""
    total = len(data)
    processed = {
        'timestamp': datetime.now().isoformat(),
        'total_records': total,
        'summary': {}
    }
    
    # Aggregate data
    for item in data:
        category = item.get('category', 'unknown')
        processed['summary'][category] = processed['summary'].get(category, 0) + 1
    
    return processed

def main():
    # Simulate data fetching
    sample_data = [
        {'id': 1, 'category': 'A', 'value': 100},
        {'id': 2, 'category': 'B', 'value': 200},
        {'id': 3, 'category': 'A', 'value': 150},
    ]
    
    result = process_data(sample_data)
    print('Processing complete:', json.dumps(result, indent=2))

if __name__ == '__main__':
    main()
```

**Use case**: ETL and data processing  
**Schedule**: `0 */6 * * *` (every 6 hours)

---

### 5. Database Backup

```python
import os
import subprocess
from datetime import datetime

def backup_database():
    """Create a database backup"""
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
    backup_file = f'backup_{timestamp}.sql'
    
    # Get database URL from environment
    db_url = os.getenv('DATABASE_URL')
    
    if not db_url:
        print('ERROR: DATABASE_URL not set')
        return
    
    print(f'Starting backup: {backup_file}')
    
    # In production, use pg_dump and upload to S3
    print(f'Backup completed: {backup_file}')
    print(f'File size: ~5.2MB')

if __name__ == '__main__':
    backup_database()
```

**Use case**: Automated database backups  
**Schedule**: `0 2 * * *` (daily at 2 AM)

---

## JavaScript Examples

### 6. API Data Sync

```javascript
const fetch = require('node-fetch');

async function syncData() {
  console.log('Starting data sync...');
  
  try {
    // Fetch data from source API
    const response = await fetch('https://api.example.com/data');
    const data = await response.json();
    
    console.log(`Fetched ${data.length} records`);
    
    // Process and sync to destination
    for (const item of data) {
      console.log(`Processing: ${item.id}`);
      // Sync logic here
    }
    
    console.log('Data sync completed successfully');
  } catch (error) {
    console.error('Sync failed:', error.message);
    throw error;
  }
}

syncData();
```

**Use case**: Sync data between systems  
**Schedule**: `0 * * * *` (every hour)

---

### 7. Webhook Processor

```javascript
const crypto = require('crypto');

function verifyWebhookSignature(payload, signature, secret) {
  const hash = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  
  return hash === signature;
}

async function processWebhook(event) {
  console.log('Processing webhook event:', event.type);
  
  switch (event.type) {
    case 'user.created':
      console.log('New user:', event.data.email);
      // Send welcome email
      break;
    
    case 'payment.successful':
      console.log('Payment received:', event.data.amount);
      // Update subscription
      break;
    
    default:
      console.log('Unknown event type:', event.type);
  }
}

// Example webhook event
const sampleEvent = {
  type: 'user.created',
  data: {
    id: '12345',
    email: 'user@example.com',
    name: 'John Doe'
  },
  timestamp: new Date().toISOString()
};

processWebhook(sampleEvent);
```

**Use case**: Process incoming webhooks  
**Schedule**: Trigger via webhook (not cron)

---

## Go Examples

### 8. Performance Monitor

```go
package main

import (
    "fmt"
    "time"
    "runtime"
)

type Metrics struct {
    Timestamp    string  `json:"timestamp"`
    GoRoutines   int     `json:"goroutines"`
    MemoryUsage  uint64  `json:"memory_usage_mb"`
    CPUCount     int     `json:"cpu_count"`
}

func collectMetrics() Metrics {
    var m runtime.MemStats
    runtime.ReadMemStats(&m)
    
    return Metrics{
        Timestamp:   time.Now().Format(time.RFC3339),
        GoRoutines:  runtime.NumGoroutine(),
        MemoryUsage: m.Alloc / 1024 / 1024,
        CPUCount:    runtime.NumCPU(),
    }
}

func main() {
    metrics := collectMetrics()
    fmt.Printf("System Metrics:\n")
    fmt.Printf("  Timestamp: %s\n", metrics.Timestamp)
    fmt.Printf("  Goroutines: %d\n", metrics.GoRoutines)
    fmt.Printf("  Memory: %d MB\n", metrics.MemoryUsage)
    fmt.Printf("  CPUs: %d\n", metrics.CPUCount)
}
```

**Use case**: System monitoring  
**Schedule**: `*/10 * * * *` (every 10 minutes)

---

## Cron Schedule Cheat Sheet

```
*     *     *     *     *
│     │     │     │     │
│     │     │     │     └─── Day of week (0-7, Sunday = 0 or 7)
│     │     │     └────────── Month (1-12)
│     │     └───────────────── Day of month (1-31)
│     └────────────────────────── Hour (0-23)
└──────────────────────────────────── Minute (0-59)
```

### Common Patterns

- `* * * * *` - Every minute
- `*/5 * * * *` - Every 5 minutes
- `0 * * * *` - Every hour
- `0 0 * * *` - Daily at midnight
- `0 9 * * *` - Daily at 9 AM
- `0 9 * * 1-5` - Weekdays at 9 AM
- `0 0 * * 0` - Weekly on Sunday
- `0 0 1 * *` - Monthly on the 1st
- `0 0 1 1 *` - Yearly on Jan 1st

---

## Tips for Production Workflows

### 1. Error Handling

Always wrap your code in try-catch blocks:

```typescript
async function main() {
  try {
    await runWorkflow();
    console.log('✅ Workflow completed successfully');
  } catch (error) {
    console.error('❌ Workflow failed:', error);
    // Send alert to monitoring service
    throw error; // Re-throw to mark run as failed
  }
}
```

### 2. Environment Variables

Use environment variables for configuration:

```typescript
const API_KEY = process.env.API_KEY;
const API_URL = process.env.API_URL || 'https://api.example.com';

if (!API_KEY) {
  throw new Error('API_KEY environment variable is required');
}
```

### 3. Logging

Add detailed logging for debugging:

```typescript
console.log('Starting workflow...');
console.log('Configuration:', { timeout: 30, retries: 3 });
console.log('Processing items...');
console.log('Workflow completed in 2.5s');
```

### 4. Idempotency

Make workflows idempotent (safe to run multiple times):

```typescript
async function processItem(id: string) {
  // Check if already processed
  if (await isAlreadyProcessed(id)) {
    console.log(`Item ${id} already processed, skipping`);
    return;
  }
  
  // Process item
  await process(id);
  
  // Mark as processed
  await markAsProcessed(id);
}
```

### 5. Timeouts

Add timeouts to prevent hanging:

```typescript
const timeout = (ms: number) => 
  new Promise((_, reject) => 
    setTimeout(() => reject(new Error('Timeout')), ms)
  );

await Promise.race([
  fetchData(),
  timeout(30000) // 30 second timeout
]);
```

---

## Testing Workflows Locally

Before deploying, test your workflows locally:

```bash
# TypeScript
npx tsx workflow.ts

# JavaScript
node workflow.js

# Python
python3 workflow.py

# Go
go run workflow.go
```

---

## Next Steps

1. Copy an example above
2. Customize it for your use case
3. Create a workflow in the dashboard
4. Deploy to Northflank
5. Set up a schedule
6. Monitor the logs

**Happy automating! 🚀**

