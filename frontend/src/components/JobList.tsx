import { useEffect } from 'react';
import { useJobsStore } from '../store/jobs.store';
import type { JobSummary } from '../types';

const STATUS_LABEL: Record<string, string> = {
  pending: 'Ожидание',
  in_progress: 'В процессе',
  completed: 'Завершено',
  cancelled: 'Отменено',
  failed: 'Ошибка',
};

function JobRow({ job, active }: { job: JobSummary; active: boolean }) {
  const { setActiveJob } = useJobsStore();

  return (
    <li
      className={`job-row ${active ? 'job-row--active' : ''}`}
      onClick={() => setActiveJob(job.id)}
    >
      <span className="job-row__id" title={job.id}>
        {job.id.slice(0, 8)}…
      </span>
      <span className={`status status--${job.status}`}>
        {STATUS_LABEL[job.status]}
      </span>
      <span className="job-row__stats">
        {job.success}/{job.total} ✓ &nbsp; {job.error} ✗
      </span>
      <span className="job-row__date">
        {new Date(job.createdAt).toLocaleTimeString()}
      </span>
    </li>
  );
}

export function JobList() {
  const { jobs, activeJobId, listLoading, fetchJobs } = useJobsStore();

  useEffect(() => {
    fetchJobs();
  }, []);

  if (listLoading && !jobs.length) return <p>Загрузка...</p>;

  return (
    <section className="job-list">
      <h2>Задания</h2>
      {!jobs.length && <p className="muted">Нет заданий</p>}
      <ul>
        {jobs.map((job) => (
          <JobRow key={job.id} job={job} active={job.id === activeJobId} />
        ))}
      </ul>
    </section>
  );
}
