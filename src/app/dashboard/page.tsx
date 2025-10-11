'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';
import { 
  Code2, 
  Plus, 
  Play, 
  Rocket, 
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle2,
  XCircle
} from 'lucide-react';

interface Workflow {
  id: string;
  name: string;
  description: string;
  status: string;
  language: string;
  schedule: string | null;
  enabled: boolean;
  createdAt: string;
  lastDeployedAt: string | null;
  lastRunAt: string | null;
}

export default function DashboardPage() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWorkflows();
  }, []);

  const fetchWorkflows = async () => {
    try {
      const response = await fetch('/api/workflows', {
        headers: {
          'x-user-id': 'demo-user',
        },
      });
      const data = await response.json();
      setWorkflows(data.workflows);
    } catch (error) {
      console.error('Error fetching workflows:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'deployed':
        return <Badge variant="success"><CheckCircle2 className="h-3 w-3 mr-1" /> Deployed</Badge>;
      case 'failed':
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" /> Failed</Badge>;
      case 'draft':
        return <Badge variant="secondary"><AlertCircle className="h-3 w-3 mr-1" /> Draft</Badge>;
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
          <Link href="/workflows/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Workflow
            </Button>
          </Link>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your workflows, deployments, and scheduled jobs
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Workflows</CardDescription>
              <CardTitle className="text-3xl">{workflows.length}</CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Deployed</CardDescription>
              <CardTitle className="text-3xl">
                {workflows.filter(w => w.status === 'deployed').length}
              </CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Scheduled</CardDescription>
              <CardTitle className="text-3xl">
                {workflows.filter(w => w.schedule && w.enabled).length}
              </CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Draft</CardDescription>
              <CardTitle className="text-3xl">
                {workflows.filter(w => w.status === 'draft').length}
              </CardTitle>
            </CardHeader>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Workflows</CardTitle>
            <CardDescription>
              All your code workflows and their status
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-muted-foreground">
                Loading workflows...
              </div>
            ) : workflows.length === 0 ? (
              <div className="text-center py-12">
                <Code2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No workflows yet</h3>
                <p className="text-muted-foreground mb-4">
                  Create your first workflow to get started
                </p>
                <Link href="/workflows/new">
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Workflow
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {workflows.map((workflow) => (
                  <div
                    key={workflow.id}
                    className="border rounded-lg p-4 hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-lg">{workflow.name}</h3>
                          {getStatusBadge(workflow.status)}
                          <Badge variant="outline">{workflow.language}</Badge>
                          {workflow.schedule && workflow.enabled && (
                            <Badge variant="info">
                              <Calendar className="h-3 w-3 mr-1" />
                              Scheduled
                            </Badge>
                          )}
                        </div>
                        {workflow.description && (
                          <p className="text-sm text-muted-foreground mb-2">
                            {workflow.description}
                          </p>
                        )}
                        <div className="flex gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Created {formatDate(workflow.createdAt)}
                          </span>
                          {workflow.lastDeployedAt && (
                            <span className="flex items-center gap-1">
                              <Rocket className="h-3 w-3" />
                              Deployed {formatDate(workflow.lastDeployedAt)}
                            </span>
                          )}
                          {workflow.lastRunAt && (
                            <span className="flex items-center gap-1">
                              <Play className="h-3 w-3" />
                              Last run {formatDate(workflow.lastRunAt)}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Link href={`/workflows/${workflow.id}`}>
                          <Button size="sm" variant="outline">View</Button>
                        </Link>
                        {workflow.status === 'deployed' && (
                          <Button 
                            size="sm" 
                            onClick={() => {/* Implement run */}}
                          >
                            <Play className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

