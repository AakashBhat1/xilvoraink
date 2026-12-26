export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
}

export interface ApiErrorDetail {
  code: string;
  message: string;
  fields?: Record<string, string>;
}

export interface ApiSuccessEnvelope<TData> {
  success: true;
  data: TData;
  meta?: PaginationMeta;
}

export interface ApiErrorEnvelope {
  success: false;
  error: ApiErrorDetail;
}

export type ApiEnvelope<TData> = ApiSuccessEnvelope<TData> | ApiErrorEnvelope;

export interface HealthStatus {
  status: 'ok';
  service: string;
  timestamp: string;
}

export interface ReadyStatus {
  status: 'ready';
  database: 'ok';
  migrationsApplied: number;
  timestamp: string;
}
