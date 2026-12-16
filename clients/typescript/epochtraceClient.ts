export interface HealthResponse {
  success: boolean;
  status: 'healthy';
  timestamp: string;
  uptimeSeconds: number;
  environment: string;
}

export interface ChatRequest {
  message: string;
}

export interface ChatResponse {
  success: boolean;
  reply: string;
  model: string;
}

export interface ContactRequest {
  fullName: string;
  emailAddress: string;
  companyName?: string;
  serviceInterest?: string;
  message: string;
}

export interface ContactResponse {
  success: boolean;
  message: string;
  data: {
    id: string;
    date: string;
    storageMode: 'file' | 'ephemeral';
  };
}

export interface ApiErrorEnvelope {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

export class EpochTraceApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'EpochTraceApiError';
    this.status = status;
    this.code = code;
  }
}

export interface ClientOptions {
  baseUrl?: string;
  timeoutMs?: number;
  fetchFn?: typeof fetch;
}

export class EpochTraceClient {
  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  private readonly fetchFn: typeof fetch;

  constructor(options: ClientOptions = {}) {
    this.baseUrl = (options.baseUrl ?? 'http://localhost:3001').replace(/\/+$/, '');
    this.timeoutMs = options.timeoutMs ?? 15000;
    this.fetchFn = options.fetchFn ?? fetch;
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await this.fetchFn(`${this.baseUrl}${path}`, {
        ...init,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          ...(init.headers ?? {}),
        },
        signal: controller.signal,
      });

      const body = (await response.json().catch(() => null)) as T | ApiErrorEnvelope | null;

      if (!response.ok) {
        const errBody = body as ApiErrorEnvelope | null;
        throw new EpochTraceApiError(
          response.status,
          errBody?.error?.code ?? `HTTP_${response.status}`,
          errBody?.error?.message ?? response.statusText
        );
      }

      return body as T;
    } finally {
      clearTimeout(timer);
    }
  }

  getHealth(): Promise<HealthResponse> {
    return this.request<HealthResponse>('/api/health', { method: 'GET' });
  }

  sendChat(payload: ChatRequest): Promise<ChatResponse> {
    return this.request<ChatResponse>('/api/chat', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  submitContact(payload: ContactRequest): Promise<ContactResponse> {
    return this.request<ContactResponse>('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }
}
