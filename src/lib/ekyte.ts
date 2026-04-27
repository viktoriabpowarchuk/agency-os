const EKYTE_API_BASE = 'https://api.ekyte.com/api';
const EKYTE_API_V2_BASE = 'https://api.ekyte.com/api/v2';

export interface EkyteWorkspace {
  id: number;
  name: string;
  active: number;
}

export interface EkyteTask {
  id: number;
  title: string;
  situation: number;
  workspaceId: number;
  executorId?: string;
  currentDueDate?: string;
  description?: string;
}

class EkyteClient {
  private get token() { return process.env.EKYTE_BEARER_TOKEN || ''; }
  private get companyId() { return process.env.EKYTE_COMPANY_ID || ''; }

  private get headers() {
    return {
      'Authorization': `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    };
  }

  private async fetchEkyte<T>(url: string, options: RequestInit = {}): Promise<T> {
    const res = await fetch(url, { ...options, headers: { ...this.headers, ...options.headers } });
    if (!res.ok) {
      const errorText = await res.text();
      console.error(`Ekyte API Error [${res.status}]:`, errorText);
      throw new Error(`Ekyte API Error: ${res.status}`);
    }
    return res.json();
  }

  async listWorkspaces(): Promise<EkyteWorkspace[]> {
    return this.fetchEkyte<EkyteWorkspace[]>(`${EKYTE_API_BASE}/companies/${this.companyId}/workspaces`);
  }

  async listTasks(filters: Record<string, string> = {}): Promise<EkyteTask[]> {
    const query = new URLSearchParams({ limit: '500', ...filters });
    return this.fetchEkyte<EkyteTask[]>(`${EKYTE_API_V2_BASE}/companies/${this.companyId}/ctc-tasks?${query.toString()}`);
  }

  async updateTask(taskId: number, data: Partial<EkyteTask>): Promise<void> {
    await this.fetchEkyte(`${EKYTE_API_V2_BASE}/companies/${this.companyId}/ctc-tasks/${taskId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async createTask(data: { workspaceId: number; title: string; situation: number; currentDueDate?: string; description?: string; executorId?: string }): Promise<EkyteTask> {
    return this.fetchEkyte<EkyteTask>(`${EKYTE_API_V2_BASE}/companies/${this.companyId}/ctc-tasks`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
}

export const ekyte = new EkyteClient();
