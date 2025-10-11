/**
 * Simple logger utility
 * In production, replace with a proper logging service like Winston or Pino
 */

import { db } from '@/db';
import { logs } from '@/db/schema';

type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LogOptions {
  workflowId?: string;
  deploymentId?: number;
  runId?: number;
  userId?: string;
  metadata?: any;
}

export class Logger {
  private context: string;

  constructor(context: string = 'App') {
    this.context = context;
  }

  private formatMessage(level: LogLevel, message: string): string {
    const timestamp = new Date().toISOString();
    return `[${timestamp}] [${level.toUpperCase()}] [${this.context}] ${message}`;
  }

  private async saveToDatabase(
    level: LogLevel,
    message: string,
    options: LogOptions = {}
  ): Promise<void> {
    try {
      await db.insert(logs).values({
        level,
        message,
        workflowId: options.workflowId || null,
        deploymentId: options.deploymentId || null,
        runId: options.runId || null,
        userId: options.userId || 'system',
        metadata: options.metadata || null,
      });
    } catch (error) {
      // If database logging fails, just log to console
      console.error('Failed to save log to database:', error);
    }
  }

  info(message: string, options: LogOptions = {}): void {
    console.log(this.formatMessage('info', message));
    this.saveToDatabase('info', message, options);
  }

  warn(message: string, options: LogOptions = {}): void {
    console.warn(this.formatMessage('warn', message));
    this.saveToDatabase('warn', message, options);
  }

  error(message: string, error?: any, options: LogOptions = {}): void {
    const errorDetails = error instanceof Error ? error.stack : String(error);
    const fullMessage = error ? `${message}: ${errorDetails}` : message;
    console.error(this.formatMessage('error', fullMessage));
    this.saveToDatabase('error', fullMessage, {
      ...options,
      metadata: { ...options.metadata, error: errorDetails },
    });
  }

  debug(message: string, options: LogOptions = {}): void {
    if (process.env.NODE_ENV === 'development') {
      console.debug(this.formatMessage('debug', message));
      this.saveToDatabase('debug', message, options);
    }
  }
}

// Create default logger instance
export const logger = new Logger();

// Helper to create context-specific loggers
export function createLogger(context: string): Logger {
  return new Logger(context);
}

