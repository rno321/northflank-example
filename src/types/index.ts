/**
 * Type definitions for the application
 */

export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface WorkflowCreateInput {
  name: string;
  description?: string;
  code: string;
  language: 'typescript' | 'javascript' | 'python' | 'go';
  schedule?: string;
}

export interface WorkflowUpdateInput {
  name?: string;
  description?: string;
  code?: string;
  schedule?: string;
  enabled?: boolean;
}

export interface DeploymentOptions {
  env?: Record<string, string>;
  port?: number;
  buildCommand?: string;
  startCommand?: string;
}

export interface ScheduleOptions {
  cronExpression: string;
  timezone?: string;
  enabled?: boolean;
}

export interface LogFilter {
  workflowId?: string;
  deploymentId?: number;
  runId?: number;
  level?: 'info' | 'warn' | 'error' | 'debug';
  limit?: number;
  offset?: number;
}

export type WorkflowStatus = 'draft' | 'deployed' | 'failed' | 'archived';
export type DeploymentStatus = 'pending' | 'building' | 'deployed' | 'failed' | 'stopped';
export type RunStatus = 'running' | 'success' | 'failed';
export type TriggerType = 'manual' | 'scheduled' | 'webhook';

