import { create } from 'zustand';
import { jobsApi } from '../api/jobs.api';
import type { Job, JobSummary } from '../types';

const TERMINAL_STATUSES = ['completed', 'cancelled', 'failed'];
const POLL_INTERVAL = 2000;

interface JobsState {
  jobs: JobSummary[];
  activeJobId: string | null;
  activeJob: Job | null;
  listLoading: boolean;
  detailLoading: boolean;
  error: string | null;

  fetchJobs: () => Promise<void>;
  createJob: (urls: string[]) => Promise<void>;
  setActiveJob: (id: string) => Promise<void>;
  cancelJob: (id: string) => Promise<void>;
  startPolling: (id: string) => void;
  stopPolling: () => void;
}

let pollingTimer: ReturnType<typeof setTimeout> | null = null;
let currentPollingId: string | null = null;

export const useJobsStore = create<JobsState>((set, get) => ({
  jobs: [],
  activeJobId: null,
  activeJob: null,
  listLoading: false,
  detailLoading: false,
  error: null,

  fetchJobs: async () => {
    set({ listLoading: true, error: null });
    try {
      const jobs = await jobsApi.getAll();
      set({ jobs });
    } catch {
      set({ error: 'Не удалось загрузить список заданий' });
    } finally {
      set({ listLoading: false });
    }
  },

  createJob: async (urls: string[]) => {
    set({ error: null });
    try {
      const { jobId } = await jobsApi.create(urls);
      await get().fetchJobs();
      await get().setActiveJob(jobId);
    } catch {
      set({ error: 'Не удалось создать задание' });
    }
  },

  setActiveJob: async (id: string) => {
    get().stopPolling();
    set({ activeJobId: id, detailLoading: true, error: null });
    try {
      const job = await jobsApi.getOne(id);
      set({ activeJob: job });
      if (!TERMINAL_STATUSES.includes(job.status)) {
        get().startPolling(id);
      }
    } catch {
      set({ error: 'Не удалось загрузить задание' });
    } finally {
      set({ detailLoading: false });
    }
  },

  cancelJob: async (id: string) => {
    try {
      await jobsApi.cancel(id);
      get().stopPolling();
      const job = await jobsApi.getOne(id);
      set((state) => ({
        activeJob: state.activeJobId === id ? job : state.activeJob,
        jobs: state.jobs.map((j) =>
          j.id === id ? { ...j, status: job.status } : j,
        ),
      }));
    } catch {
      set({ error: 'Не удалось отменить задание' });
    }
  },

  startPolling: (id: string) => {
    currentPollingId = id;

    const poll = async () => {
      if (currentPollingId !== id) return;
      try {
        const job = await jobsApi.getOne(id);
        if (currentPollingId !== id) return;

        set((state) => ({
          activeJob: state.activeJobId === id ? job : state.activeJob,
          jobs: state.jobs.map((j) =>
            j.id === id
              ? {
                  ...j,
                  status: job.status,
                  success: job.urls.filter((u) => u.status === 'success').length,
                  error: job.urls.filter((u) => u.status === 'error').length,
                }
              : j,
          ),
        }));

        if (!TERMINAL_STATUSES.includes(job.status)) {
          pollingTimer = setTimeout(poll, POLL_INTERVAL);
        }
      } catch {
        if (currentPollingId === id) {
          pollingTimer = setTimeout(poll, POLL_INTERVAL);
        }
      }
    };

    pollingTimer = setTimeout(poll, POLL_INTERVAL);
  },

  stopPolling: () => {
    currentPollingId = null;
    if (pollingTimer !== null) {
      clearTimeout(pollingTimer);
      pollingTimer = null;
    }
  },
}));
