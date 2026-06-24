import axios from 'axios';
import type { Job, JobSummary } from '../types';

const api = axios.create({ baseURL: 'http://localhost:3210/api' });

export const jobsApi = {
  create: async (urls: string[]): Promise<{ jobId: string }> => {
    const { data } = await api.post<{ jobId: string }>('/jobs', { urls });
    return data;
  },

  getAll: async (): Promise<JobSummary[]> => {
    const { data } = await api.get<JobSummary[]>('/jobs');
    return data;
  },

  getOne: async (id: string): Promise<Job> => {
    const { data } = await api.get<Job>(`/jobs/${id}`);
    return data;
  },

  cancel: async (id: string): Promise<void> => {
    await api.delete(`/jobs/${id}`);
  },
};
