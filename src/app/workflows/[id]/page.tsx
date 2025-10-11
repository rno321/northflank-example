'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatDate } from '@/lib/utils';
import { 
  Code2, 
  Play, 
  Rocket, 
  Calendar,
  Trash2,
  ArrowLeft,
  Clock
} from 'lucide-react';

interface Workflow {
  id: string;
  name: string;
  description: string;
  code: string;
  language: string;
  status: string;
  schedule: string | null;
  enabled: boolean;
  createdAt: string;
  lastDeployedAt: string | null;
  lastRunAt: string | null;
}

export default function WorkflowDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [workflow, setWorkflow] = useState<Workflow | null>(null);
  const [loading, setLoading] = useState(true);
  const [deploying, setDeploying] = useState(false);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    fetchWorkflow();
  }, [params.id]);

  const fetchWorkflow = async () => {
    try {
      const response = await fetch(`/api/workflows/${params.id}`, {
        headers: { 'x-user-id': 'demo-user' },
      });
      const data = await response.json();
      setWorkflow(data.workflow);
    } catch (error) {
      console.error('Error fetching workflow:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeploy = async () => {
    setDeploying(true);
    try {
      const response = await fetch(`/api/workflows/${params.id}/deploy`, {
        method: 'POST',
        headers: { 'x-user-id': 'demo-user' },
      });
      if (response.ok) {
        alert('Deployment started! Check logs for progress.');
        fetchWorkflow();
      }
    } catch (error) {
      console.error('Error deploying:', error);
      alert('Failed to deploy workflow');
    } finally {
      setDeploying(false);
    }
  };

  const handleRun = async () => {
    setRunning(true);
    try {
      const response = await fetch(`/api/workflows/${params.id}/run`, {
        method: 'POST',
        headers: { 'x-user-id': 'demo-user' },
      });
      if (response.ok) {
        alert('Workflow executed successfully!');
        fetchWorkflow();
      }
    } catch (error) {
      console.error('Error running workflow:', error);
      alert('Failed to run workflow');
    } finally {
      setRunning(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this workflow?')) return;

    try {
      const response = await fetch(`/api/workflows/${params.id}`, {
        method: 'DELETE',
        headers: { 'x-user-id': 'demo-user' },
      });
      if (response.ok) {
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Error deleting workflow:', error);
      alert('Failed to delete workflow');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-muted-foreground">Loading workflow...</div>
      </div>
    );
  }

  if (!workflow) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Workflow not found</h2>
          <Link href="/dashboard">
            <Button>Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <nav className="border-b bg-white dark:bg-gray-800">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2">
              <Code2 className="h-6 w-6" />
              <span className="font-bold text-xl">Northflank Agent</span>
            </Link>
          </div>
          <Link href="/dashboard">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold mb-2">{workflow.name}</h1>
              <p className="text-muted-foreground">{workflow.description}</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleDeploy} disabled={deploying}>
                <Rocket className="h-4 w-4 mr-2" />
                {deploying ? 'Deploying...' : 'Deploy'}
              </Button>
              {workflow.status === 'deployed' && (
                <Button onClick={handleRun} disabled={running}>
                  <Play className="h-4 w-4 mr-2" />
                  {running ? 'Running...' : 'Run'}
                </Button>
              )}
              <Button onClick={handleDelete} variant="destructive">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex gap-2">
            <Badge>{workflow.language}</Badge>
            <Badge variant={workflow.status === 'deployed' ? 'success' : 'secondary'}>
              {workflow.status}
            </Badge>
            {workflow.schedule && (
              <Badge variant="info">
                <Calendar className="h-3 w-3 mr-1" />
                {workflow.schedule}
              </Badge>
            )}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Created</CardDescription>
              <CardTitle className="text-lg">
                {formatDate(workflow.createdAt)}
              </CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Last Deployed</CardDescription>
              <CardTitle className="text-lg">
                {workflow.lastDeployedAt ? formatDate(workflow.lastDeployedAt) : 'Never'}
              </CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Last Run</CardDescription>
              <CardTitle className="text-lg">
                {workflow.lastRunAt ? formatDate(workflow.lastRunAt) : 'Never'}
              </CardTitle>
            </CardHeader>
          </Card>
        </div>

        <Tabs defaultValue="code" className="space-y-4">
          <TabsList>
            <TabsTrigger value="code">Code</TabsTrigger>
            <TabsTrigger value="logs">Logs</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="code">
            <Card>
              <CardHeader>
                <CardTitle>Source Code</CardTitle>
                <CardDescription>
                  View and edit your workflow code
                </CardDescription>
              </CardHeader>
              <CardContent>
                <pre className="bg-muted p-4 rounded-lg overflow-x-auto">
                  <code>{workflow.code}</code>
                </pre>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="logs">
            <Card>
              <CardHeader>
                <CardTitle>Workflow Logs</CardTitle>
                <CardDescription>
                  Recent activity and execution logs
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  No logs available. Deploy and run the workflow to see logs.
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>Workflow Settings</CardTitle>
                <CardDescription>
                  Configure deployment and scheduling options
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Language</label>
                    <p className="text-sm text-muted-foreground">{workflow.language}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Schedule</label>
                    <p className="text-sm text-muted-foreground">
                      {workflow.schedule || 'No schedule set'}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Enabled</label>
                    <p className="text-sm text-muted-foreground">
                      {workflow.enabled ? 'Yes' : 'No'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

