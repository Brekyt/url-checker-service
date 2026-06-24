import { useJobsStore } from '../store/jobs.store';
import type { UrlResult } from '../types';

const STATUS_LABEL: Record<string, string> = {
  pending: 'Ожидание',
  in_progress: 'Проверяется',
  success: 'Успех',
  error: 'Ошибка',
  cancelled: 'Отменено',
};

function UrlRow({ result }: { result: UrlResult }) {
  return (
    <li className={`url-row url-row--${result.status}`}>
      <span className={`status status--${result.status}`}>
        {STATUS_LABEL[result.status]}
      </span>
      <span className="url-row__url" title={result.url}>
        {result.url}
      </span>
      {result.httpStatus && (
        <span className="url-row__http">{result.httpStatus}</span>
      )}
      {result.error && (
        <span className="url-row__error">{result.error}</span>
      )}
      {result.duration !== undefined && (
        <span className="url-row__duration">{(result.duration / 1000).toFixed(1)}s</span>
      )}
    </li>
  );
}

export function JobDetail() {
  const { activeJob, activeJobId, detailLoading, cancelJob } = useJobsStore();

  if (!activeJobId) return null;
  if (detailLoading && !activeJob) return <p>Загрузка...</p>;
  if (!activeJob) return null;

  const done = activeJob.urls.filter((u) =>
    ['success', 'error', 'cancelled'].includes(u.status),
  ).length;
  const total = activeJob.urls.length;
  const canCancel = ['pending', 'in_progress'].includes(activeJob.status);

  return (
    <section className="job-detail">
      <div className="job-detail__header">
        <h2>Задание {activeJob.id.slice(0, 8)}…</h2>
        <span className={`status status--${activeJob.status}`}>
          {activeJob.status}
        </span>
        {canCancel && (
          <button
            className="btn-cancel"
            onClick={() => cancelJob(activeJob.id)}
          >
            Отменить задание
          </button>
        )}
      </div>

      <p className="job-detail__progress">
        Обработано: {done} из {total}
      </p>

      <ul className="url-list">
        {activeJob.urls.map((result, i) => (
          <UrlRow key={i} result={result} />
        ))}
      </ul>
    </section>
  );
}
