export type JobStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled' | 'failed';
export type UrlStatus = 'pending' | 'in_progress' | 'success' | 'error' | 'cancelled';

export interface UrlResult {
  url: string;
  status: UrlStatus;
  httpStatus?: number;
  error?: string;
  startedAt?: Date;
  finishedAt?: Date;
  duration?: number;
}

export interface Job {
  id: string;
  createdAt: Date;
  status: JobStatus;
  urls: UrlResult[];
}

export interface JobSummary {
  id: string;
  createdAt: Date;
  status: JobStatus;
  total: number;
  success: number;
  error: number;
}
