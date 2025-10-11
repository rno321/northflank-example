import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Code2, Zap, Calendar, BarChart3 } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <nav className="border-b bg-white/50 backdrop-blur-sm dark:bg-gray-900/50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code2 className="h-6 w-6" />
            <span className="font-bold text-xl">Northflank Agent</span>
          </div>
          <div className="flex gap-2">
            <Link href="/dashboard">
              <Button>Go to Dashboard</Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            AI-Powered Coding Agent
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Create, deploy, and schedule code workflows with AI assistance. Deploy to Northflank with a single click.
          </p>
          <div className="mt-8 flex gap-4 justify-center">
            <Link href="/dashboard">
              <Button size="lg">Get Started</Button>
            </Link>
            <Link href="/agent">
              <Button size="lg" variant="outline">Try AI Agent</Button>
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card>
            <CardHeader>
              <Code2 className="h-8 w-8 mb-2 text-blue-600" />
              <CardTitle>AI Coding Agent</CardTitle>
              <CardDescription>
                Chat with AI to create workflows in TypeScript, Python, Go, or JavaScript
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Zap className="h-8 w-8 mb-2 text-purple-600" />
              <CardTitle>One-Click Deploy</CardTitle>
              <CardDescription>
                Deploy your code to Northflank instantly with automatic Docker containerization
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Calendar className="h-8 w-8 mb-2 text-green-600" />
              <CardTitle>Scheduled Jobs</CardTitle>
              <CardDescription>
                Schedule workflows to run automatically using cron expressions
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <BarChart3 className="h-8 w-8 mb-2 text-orange-600" />
              <CardTitle>Monitor & Logs</CardTitle>
              <CardDescription>
                Track deployments, view logs, and monitor workflow executions in real-time
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle>How It Works</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                1
              </div>
              <div>
                <h3 className="font-semibold mb-1">Chat with AI</h3>
                <p className="text-muted-foreground">
                  Describe what you want to build. The AI agent will help you write production-ready code.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold">
                2
              </div>
              <div>
                <h3 className="font-semibold mb-1">Deploy to Northflank</h3>
                <p className="text-muted-foreground">
                  Click deploy and watch your code get containerized and deployed automatically.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center font-bold">
                3
              </div>
              <div>
                <h3 className="font-semibold mb-1">Schedule & Monitor</h3>
                <p className="text-muted-foreground">
                  Set up cron schedules, run manually, and monitor all executions from the dashboard.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      <footer className="border-t mt-16 py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>Built with Next.js, Vercel AI SDK, and Northflank</p>
        </div>
      </footer>
    </div>
  );
}

