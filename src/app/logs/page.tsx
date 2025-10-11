'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatDate } from '@/lib/utils';
import { Code2, RefreshCw } from 'lucide-react';

interface Log {
  id: number;
  workflowId: string | null;
  level: string;
  message: string;
  timestamp: string;
  metadata: any;
}

interface Deployment {
  deployment: {
    id: number;
    workflowId: string;
    status: string;
    createdAt: string;
    completedAt: string | null;
  };
  workflow: {
    name: string;
  };
}

interface Run {
  run: {
    id: number;
    workflowId: string;
    status: string;
    trigger: string;
    duration: number | null;
    startedAt: string;
    completedAt: string | null;
  };
  workflow: {
    name: string;
  };
}

export default function LogsPage() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [runs, setRuns] = useState<Run[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [logsRes, deploymentsRes, runsRes] = await Promise.all([
        fetch('/api/logs?limit=50', { headers: { 'x-user-id': 'demo-user' } }),
        fetch('/api/deployments', { headers: { 'x-user-id': 'demo-user' } }),
        fetch('/api/runs', { headers: { 'x-user-id': 'demo-user' } }),
      ]);

      const [logsData, deploymentsData, runsData] = await Promise.all([
        logsRes.json(),
        deploymentsRes.json(),
        runsRes.json(),
      ]);

      setLogs(logsData.logs);
      setDeployments(deploymentsData.deployments);
      setRuns(runsData.runs);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getLevelBadge = (level: string) => {
    switch (level) {
      case 'error':
        return <Badge variant="destructive">ERROR</Badge>;
      case 'warn':
        return <Badge variant="warning">WARN</Badge>;
      case 'info':
        return <Badge variant="info">INFO</Badge>;
      case 'debug':
        return <Badge variant="secondary">DEBUG</Badge>;
      default:
        return <Badge variant="outline">{level}</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
      case 'deployed':
        return <Badge variant="success">{status}</Badge>;
      case 'failed':
        return <Badge variant="destructive">{status}</Badge>;
      case 'running':
      case 'building':
        return <Badge variant="info">{status}</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <nav className="border-b bg-white dark:bg-gray-800">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2">
              <Code2 className="h-6 w-6" />
              <span className="font-bold text-xl">Northflank Agent</span>
            </Link>
            <div className="flex gap-4">
              <Link href="/dashboard">
                <Button variant="ghost">Dashboard</Button>
              </Link>
              <Link href="/agent">
                <Button variant="ghost">AI Agent</Button>
              </Link>
              <Link href="/logs">
                <Button variant="ghost">Logs</Button>
              </Link>
            </div>
          </div>
          <Button onClick={fetchData} variant="outline" disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Logs & Activity</h1>
          <p className="text-muted-foreground">
            Monitor deployments, runs, and system logs
          </p>
        </div>

        <Tabs defaultValue="logs" className="space-y-4">
          <TabsList>
            <TabsTrigger value="logs">System Logs</TabsTrigger>
            <TabsTrigger value="deployments">Deployments</TabsTrigger>
            <TabsTrigger value="runs">Workflow Runs</TabsTrigger>
          </TabsList>

          <TabsContent value="logs">
            <Card>
              <CardHeader>
                <CardTitle>System Logs</CardTitle>
                <CardDescription>Recent activity and events</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8 text-muted-foreground">
                    Loading logs...
                  </div>
                ) : logs.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No logs yet
                  </div>
                ) : (
                  <div className="space-y-2">
                    {logs.map((log) => (
                      <div
                        key={log.id}
                        className="border rounded-lg p-3 hover:bg-accent/50 transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          {getLevelBadge(log.level)}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm">{log.message}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {formatDate(log.timestamp)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="deployments">
            <Card>
              <CardHeader>
                <CardTitle>Deployments</CardTitle>
                <CardDescription>Recent deployment history</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8 text-muted-foreground">
                    Loading deployments...
                  </div>
                ) : deployments.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No deployments yet
                  </div>
                ) : (
                  <div className="space-y-3">
                    {deployments.map(({ deployment, workflow }) => (
                      <div
                        key={deployment.id}
                        className="border rounded-lg p-4 hover:bg-accent/50 transition-colors"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-semibold">{workflow.name}</h3>
                            <p className="text-sm text-muted-foreground">
                              Deployment #{deployment.id}
                            </p>
                          </div>
                          {getStatusBadge(deployment.status)}
                        </div>
                        <div className="flex gap-4 text-xs text-muted-foreground">
                          <span>Started: {formatDate(deployment.createdAt)}</span>
                          {deployment.completedAt && (
                            <span>Completed: {formatDate(deployment.completedAt)}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="runs">
            <Card>
              <CardHeader>
                <CardTitle>Workflow Runs</CardTitle>
                <CardDescription>Execution history</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8 text-muted-foreground">
                    Loading runs...
                  </div>
                ) : runs.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No runs yet
                  </div>
                ) : (
                  <div className="space-y-3">
                    {runs.map(({ run, workflow }) => (
                      <div
                        key={run.id}
                        className="border rounded-lg p-4 hover:bg-accent/50 transition-colors"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-semibold">{workflow.name}</h3>
                            <p className="text-sm text-muted-foreground">
                              Run #{run.id} • {run.trigger}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            {getStatusBadge(run.status)}
                            {run.duration && (
                              <Badge variant="outline">{run.duration}ms</Badge>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-4 text-xs text-muted-foreground">
                          <span>Started: {formatDate(run.startedAt)}</span>
                          {run.completedAt && (
                            <span>Completed: {formatDate(run.completedAt)}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

