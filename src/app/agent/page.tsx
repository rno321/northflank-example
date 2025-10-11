'use client';

import { useState } from 'react';
import { useChat } from 'ai/react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Code2, Send, Sparkles } from 'lucide-react';

export default function AgentPage() {
  const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat({
    api: '/api/chat',
  });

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
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-6 w-6 text-purple-600" />
            <h1 className="text-3xl font-bold">AI Coding Agent</h1>
          </div>
          <p className="text-muted-foreground">
            Chat with AI to create, improve, and deploy code workflows
          </p>
        </div>

        <Card className="mb-4">
          <CardContent className="p-6">
            <div className="h-[500px] overflow-y-auto mb-4 space-y-4">
              {messages.length === 0 ? (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center max-w-md">
                    <Sparkles className="h-12 w-12 mx-auto mb-4 text-purple-600" />
                    <h3 className="text-lg font-semibold mb-2">Start a conversation</h3>
                    <p className="text-muted-foreground mb-4">
                      Ask me to create a workflow, generate a Dockerfile, or help with your code.
                    </p>
                    <div className="grid gap-2 text-sm">
                      <Button 
                        variant="outline" 
                        className="justify-start"
                        onClick={() => {
                          handleInputChange({
                            target: { value: "Create a TypeScript workflow that sends daily email reports" }
                          } as any);
                        }}
                      >
                        Create a TypeScript workflow that sends daily email reports
                      </Button>
                      <Button 
                        variant="outline" 
                        className="justify-start"
                        onClick={() => {
                          handleInputChange({
                            target: { value: "Generate a Python script for data processing" }
                          } as any);
                        }}
                      >
                        Generate a Python script for data processing
                      </Button>
                      <Button 
                        variant="outline" 
                        className="justify-start"
                        onClick={() => {
                          handleInputChange({
                            target: { value: "Help me create a cron job that runs every hour" }
                          } as any);
                        }}
                      >
                        Help me create a cron job that runs every hour
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${
                      message.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-[80%] rounded-lg p-4 ${
                        message.role === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted'
                      }`}
                    >
                      <div className="whitespace-pre-wrap">{message.content}</div>
                      {message.role === 'assistant' && message.toolInvocations && (
                        <div className="mt-2 pt-2 border-t border-border/50">
                          <div className="text-xs text-muted-foreground">
                            {message.toolInvocations.map((tool: any, idx: number) => (
                              <div key={idx}>🔧 Used tool: {tool.toolName}</div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-muted rounded-lg p-4">
                    <div className="flex items-center gap-2">
                      <div className="animate-pulse">Thinking...</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={handleInputChange}
                placeholder="Ask me anything about creating workflows..."
                className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
                disabled={isLoading}
              />
              <Button type="submit" disabled={isLoading}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tips</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>• Ask me to create workflows in TypeScript, JavaScript, Python, or Go</p>
            <p>• I can generate Dockerfiles for your code</p>
            <p>• Request help with cron expressions for scheduling</p>
            <p>• Get code explanations and improvement suggestions</p>
            <p>• I'll provide production-ready code with error handling</p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

