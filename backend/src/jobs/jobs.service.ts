import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import axios from 'axios';
import { CreateJobDto } from './dto/create-job.dto';
import { Job, JobStatus, JobSummary, UrlResult } from './jobs.types';

const MAX_CONCURRENT = 5;
const TERMINAL_STATUSES: JobStatus[] = ['completed', 'cancelled', 'failed'];

@Injectable()
export class JobsService {
  private jobs = new Map<string, Job>();

  create(dto: CreateJobDto): { jobId: string } {
    const id = randomUUID();
    const job: Job = {
      id,
      createdAt: new Date(),
      status: 'pending',
      urls: dto.urls.map((url) => ({ url, status: 'pending' })),
    };
    this.jobs.set(id, job);
    this.processJob(id);
    return { jobId: id };
  }

  findAll(): JobSummary[] {
    return Array.from(this.jobs.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map((job) => this.toSummary(job));
  }

  findOne(id: string): Job {
    const job = this.jobs.get(id);
    if (!job) throw new NotFoundException(`Job ${id} not found`);
    return job;
  }

  cancel(id: string): void {
    const job = this.jobs.get(id);
    if (!job) throw new NotFoundException(`Job ${id} not found`);
    if (TERMINAL_STATUSES.includes(job.status)) return;

    job.status = 'cancelled';
    for (const urlResult of job.urls) {
      if (urlResult.status === 'pending') {
        urlResult.status = 'cancelled';
      }
    }
  }

  private isCancelled(id: string): boolean {
    return this.jobs.get(id)?.status === 'cancelled';
  }

  private async processJob(id: string): Promise<void> {
    const job = this.jobs.get(id);
    if (!job) return;

    job.status = 'in_progress';

    const queue = [...job.urls];
    let active = 0;
    let index = 0;

    await new Promise<void>((resolve) => {
      const next = () => {
        while (active < MAX_CONCURRENT && index < queue.length) {
          if (this.isCancelled(id)) {
            if (active === 0) resolve();
            return;
          }
          const urlResult = queue[index++];
          if (urlResult.status === 'cancelled') {
            continue;
          }
          active++;
          this.checkUrl(id, urlResult).then(() => {
            active--;
            if (index >= queue.length && active === 0) {
              resolve();
            } else {
              next();
            }
          });
        }
        if (active === 0 && index >= queue.length) resolve();
      };
      next();
    });

    if (!this.isCancelled(id)) {
      const hasFailed = job.urls.some((u) => u.status === 'error');
      job.status = hasFailed ? 'failed' : 'completed';
    }
  }

  private async checkUrl(jobId: string, urlResult: UrlResult): Promise<void> {
    if (this.isCancelled(jobId)) {
      urlResult.status = 'cancelled';
      return;
    }

    urlResult.status = 'in_progress';
    urlResult.startedAt = new Date();

    const delay = Math.random() * 10000;
    await new Promise((r) => setTimeout(r, delay));

    if (this.isCancelled(jobId)) {
      urlResult.status = 'cancelled';
      urlResult.finishedAt = new Date();
      return;
    }

    try {
      const response = await axios.head(urlResult.url, { timeout: 10000 });
      urlResult.httpStatus = response.status;
      urlResult.status = 'success';
    } catch (err: any) {
      if (err.response) {
        urlResult.httpStatus = err.response.status;
        urlResult.status = 'error';
        urlResult.error = `HTTP ${err.response.status}`;
      } else {
        urlResult.status = 'error';
        urlResult.error = err.message ?? 'Unknown error';
      }
    } finally {
      urlResult.finishedAt = new Date();
      if (urlResult.startedAt) {
        urlResult.duration = urlResult.finishedAt.getTime() - urlResult.startedAt.getTime();
      }
    }
  }

  private toSummary(job: Job): JobSummary {
    const success = job.urls.filter((u) => u.status === 'success').length;
    const error = job.urls.filter((u) => u.status === 'error').length;
    return {
      id: job.id,
      createdAt: job.createdAt,
      status: job.status,
      total: job.urls.length,
      success,
      error,
    };
  }
}
