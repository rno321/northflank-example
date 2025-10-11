/**
 * Application constants
 */

export const SUPPORTED_LANGUAGES = [
  'typescript',
  'javascript',
  'python',
  'go',
] as const;

export const DEFAULT_PORT = 3000;

export const CRON_EXAMPLES = {
  everyMinute: '* * * * *',
  everyFiveMinutes: '*/5 * * * *',
  everyHour: '0 * * * *',
  dailyMidnight: '0 0 * * *',
  dailyNoon: '0 12 * * *',
  weekdaysNineAM: '0 9 * * 1-5',
  weeklyMonday: '0 0 * * 1',
  monthlyFirst: '0 0 1 * *',
} as const;

export const LOG_LEVELS = {
  INFO: 'info',
  WARN: 'warn',
  ERROR: 'error',
  DEBUG: 'debug',
} as const;

export const WORKFLOW_STATUS = {
  DRAFT: 'draft',
  DEPLOYED: 'deployed',
  FAILED: 'failed',
  ARCHIVED: 'archived',
} as const;

export const DEPLOYMENT_STATUS = {
  PENDING: 'pending',
  BUILDING: 'building',
  DEPLOYED: 'deployed',
  FAILED: 'failed',
  STOPPED: 'stopped',
} as const;

export const RUN_STATUS = {
  RUNNING: 'running',
  SUCCESS: 'success',
  FAILED: 'failed',
} as const;

export const TRIGGER_TYPE = {
  MANUAL: 'manual',
  SCHEDULED: 'scheduled',
  WEBHOOK: 'webhook',
} as const;

export const API_ENDPOINTS = {
  WORKFLOWS: '/api/workflows',
  DEPLOYMENTS: '/api/deployments',
  RUNS: '/api/runs',
  LOGS: '/api/logs',
  CHAT: '/api/chat',
} as const;

export const DEFAULT_TIMEZONE = 'UTC';

export const SCHEDULER_CHECK_INTERVAL = 60000; // 1 minute in milliseconds

export const DEFAULT_LOG_LIMIT = 100;

export const NORTHFLANK_REGIONS = [
  'europe-west',
  'us-east',
  'us-west',
  'asia-southeast',
] as const;

