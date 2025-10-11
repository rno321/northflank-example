/**
 * Northflank API Client
 * Handles deployment, service management, and log retrieval
 */

export interface NorthflankConfig {
  apiToken: string;
  baseUrl?: string;
}

export interface CreateProjectParams {
  name: string;
  description?: string;
  region?: string;
}

export interface CreateServiceParams {
  projectId: string;
  name: string;
  dockerfile?: string;
  buildpack?: string;
  port?: number;
  env?: Record<string, string>;
}

export interface DeploymentResult {
  projectId: string;
  serviceId: string;
  buildId: string;
  deploymentId: string;
}

export interface LogEntry {
  timestamp: string;
  message: string;
  level: string;
}

export class NorthflankClient {
  private apiToken: string;
  private baseUrl: string;

  constructor(config: NorthflankConfig) {
    this.apiToken = config.apiToken;
    this.baseUrl = config.baseUrl || 'https://api.northflank.com/v1';
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      'Authorization': `Bearer ${this.apiToken}`,
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Northflank API error: ${response.status} - ${error}`);
    }

    return response.json();
  }

  /**
   * Create a new project
   */
  async createProject(params: CreateProjectParams): Promise<any> {
    return this.request('/projects', {
      method: 'POST',
      body: JSON.stringify({
        name: params.name,
        description: params.description || '',
        region: params.region || 'europe-west',
      }),
    });
  }

  /**
   * Get project details
   */
  async getProject(projectId: string): Promise<any> {
    return this.request(`/projects/${projectId}`);
  }

  /**
   * List all projects
   */
  async listProjects(): Promise<any> {
    return this.request('/projects');
  }

  /**
   * Delete a project
   */
  async deleteProject(projectId: string): Promise<void> {
    await this.request(`/projects/${projectId}`, {
      method: 'DELETE',
    });
  }

  /**
   * Create a combined service (build + deployment)
   */
  async createCombinedService(params: CreateServiceParams): Promise<any> {
    const serviceData = {
      name: params.name,
      projectId: params.projectId,
      spec: {
        kind: 'CombinedService',
        vcsData: {
          projectUrl: 'https://github.com/northflank/example-repo',
          projectType: 'github',
        },
        buildSettings: {
          dockerfile: {
            buildEngine: 'kaniko',
            dockerFilePath: params.dockerfile || '/Dockerfile',
            dockerWorkDir: '/',
          },
        },
        runtimeEnvironment: params.env || {},
        ports: [
          {
            name: 'main',
            internalPort: params.port || 3000,
            public: true,
            protocol: 'HTTP',
          },
        ],
        deployment: {
          instances: 1,
          storage: {
            ssd: 1024,
            ephemeralStorage: 1024,
          },
          docker: {
            configType: 'default',
          },
        },
      },
    };

    return this.request(`/projects/${params.projectId}/services`, {
      method: 'POST',
      body: JSON.stringify(serviceData),
    });
  }

  /**
   * Deploy code to an existing service
   */
  async deployService(projectId: string, serviceId: string, code: string): Promise<DeploymentResult> {
    // Trigger a new build
    const buildResponse = await this.request(`/projects/${projectId}/services/${serviceId}/build`, {
      method: 'POST',
      body: JSON.stringify({
        type: 'code',
        code: code,
      }),
    });

    return {
      projectId,
      serviceId,
      buildId: buildResponse.data.id,
      deploymentId: buildResponse.data.deploymentId,
    };
  }

  /**
   * Get service details
   */
  async getService(projectId: string, serviceId: string): Promise<any> {
    return this.request(`/projects/${projectId}/services/${serviceId}`);
  }

  /**
   * Get service status
   */
  async getServiceStatus(projectId: string, serviceId: string): Promise<any> {
    return this.request(`/projects/${projectId}/services/${serviceId}/status`);
  }

  /**
   * Get build logs
   */
  async getBuildLogs(projectId: string, serviceId: string, buildId: string): Promise<LogEntry[]> {
    const response = await this.request<any>(
      `/projects/${projectId}/services/${serviceId}/builds/${buildId}/logs`
    );

    return response.data.logs.map((log: any) => ({
      timestamp: log.timestamp,
      message: log.message,
      level: log.level || 'info',
    }));
  }

  /**
   * Get runtime logs
   */
  async getRuntimeLogs(projectId: string, serviceId: string, limit: number = 100): Promise<LogEntry[]> {
    const response = await this.request<any>(
      `/projects/${projectId}/services/${serviceId}/logs?limit=${limit}`
    );

    return response.data.logs.map((log: any) => ({
      timestamp: log.timestamp,
      message: log.message,
      level: log.level || 'info',
    }));
  }

  /**
   * Stop a service
   */
  async stopService(projectId: string, serviceId: string): Promise<void> {
    await this.request(`/projects/${projectId}/services/${serviceId}/pause`, {
      method: 'POST',
    });
  }

  /**
   * Start a service
   */
  async startService(projectId: string, serviceId: string): Promise<void> {
    await this.request(`/projects/${projectId}/services/${serviceId}/resume`, {
      method: 'POST',
    });
  }

  /**
   * Delete a service
   */
  async deleteService(projectId: string, serviceId: string): Promise<void> {
    await this.request(`/projects/${projectId}/services/${serviceId}`, {
      method: 'DELETE',
    });
  }

  /**
   * Create a cron job
   */
  async createCronJob(projectId: string, name: string, schedule: string, code: string): Promise<any> {
    return this.request(`/projects/${projectId}/jobs`, {
      method: 'POST',
      body: JSON.stringify({
        name,
        projectId,
        spec: {
          kind: 'CronJob',
          cronSchedule: schedule,
          buildSettings: {
            dockerfile: {
              buildEngine: 'kaniko',
              dockerFilePath: '/Dockerfile',
              dockerWorkDir: '/',
            },
          },
          runtimeEnvironment: {},
        },
      }),
    });
  }

  /**
   * Trigger a job manually
   */
  async triggerJob(projectId: string, jobId: string): Promise<any> {
    return this.request(`/projects/${projectId}/jobs/${jobId}/run`, {
      method: 'POST',
    });
  }

  /**
   * Get job runs
   */
  async getJobRuns(projectId: string, jobId: string): Promise<any> {
    return this.request(`/projects/${projectId}/jobs/${jobId}/runs`);
  }
}

/**
 * Create a Northflank client instance
 */
export function createNorthflankClient(): NorthflankClient {
  const apiToken = process.env.NORTHFLANK_API_TOKEN;
  
  if (!apiToken) {
    throw new Error('NORTHFLANK_API_TOKEN is not set');
  }

  return new NorthflankClient({ apiToken });
}

