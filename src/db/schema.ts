import { pgTable, text, timestamp, json, boolean, integer, serial, bigint } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  name: text('name'),
  image: text('image'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const workflows = pgTable('workflows', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description'),
  code: text('code').notNull(),
  language: text('language').notNull().default('typescript'),
  status: text('status').notNull().default('draft'), // draft, deployed, failed, archived
  schedule: text('schedule'), // cron expression
  enabled: boolean('enabled').default(false),
  northflankProjectId: text('northflank_project_id'),
  northflankServiceId: text('northflank_service_id'),
  metadata: json('metadata'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  lastDeployedAt: timestamp('last_deployed_at'),
  lastRunAt: timestamp('last_run_at'),
});

export const deployments = pgTable('deployments', {
  id: serial('id').primaryKey(),
  workflowId: text('workflow_id').notNull().references(() => workflows.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  status: text('status').notNull().default('pending'), // pending, building, deployed, failed, stopped
  northflankBuildId: text('northflank_build_id'),
  northflankDeploymentId: text('northflank_deployment_id'),
  buildLogs: text('build_logs'),
  errorMessage: text('error_message'),
  metadata: json('metadata'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  completedAt: timestamp('completed_at'),
});

export const workflowRuns = pgTable('workflow_runs', {
  id: serial('id').primaryKey(),
  workflowId: text('workflow_id').notNull().references(() => workflows.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  status: text('status').notNull().default('running'), // running, success, failed
  trigger: text('trigger').notNull(), // manual, scheduled, webhook
  output: text('output'),
  errorMessage: text('error_message'),
  duration: integer('duration'), // in milliseconds
  metadata: json('metadata'),
  startedAt: timestamp('started_at').defaultNow().notNull(),
  completedAt: timestamp('completed_at'),
});

export const logs = pgTable('logs', {
  id: serial('id').primaryKey(),
  workflowId: text('workflow_id').references(() => workflows.id, { onDelete: 'cascade' }),
  deploymentId: integer('deployment_id').references(() => deployments.id, { onDelete: 'cascade' }),
  runId: integer('run_id').references(() => workflowRuns.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  level: text('level').notNull().default('info'), // info, warn, error, debug
  message: text('message').notNull(),
  metadata: json('metadata'),
  timestamp: timestamp('timestamp').defaultNow().notNull(),
});

export const schedules = pgTable('schedules', {
  id: serial('id').primaryKey(),
  workflowId: text('workflow_id').notNull().references(() => workflows.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  cronExpression: text('cron_expression').notNull(),
  timezone: text('timezone').default('UTC'),
  enabled: boolean('enabled').default(true),
  lastRunAt: timestamp('last_run_at'),
  nextRunAt: timestamp('next_run_at'),
  metadata: json('metadata'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type Workflow = typeof workflows.$inferSelect;
export type Deployment = typeof deployments.$inferSelect;
export type WorkflowRun = typeof workflowRuns.$inferSelect;
export type Log = typeof logs.$inferSelect;
export type Schedule = typeof schedules.$inferSelect;

