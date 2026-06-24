import { useState } from 'react';
import { useJobsStore } from '../store/jobs.store';

export function JobForm() {
  const [text, setText] = useState('');
  const { createJob, error } = useJobsStore();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const urls = text
      .split('\n')
      .map((u) => u.trim())
      .filter(Boolean);
    if (!urls.length) return;

    setSubmitting(true);
    await createJob(urls);
    setSubmitting(false);
    setText('');
  };

  return (
    <form onSubmit={handleSubmit} className="job-form">
      <h2>Новое задание</h2>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={'https://example.com\nhttps://google.com'}
        rows={6}
        disabled={submitting}
      />
      {error && <p className="error">{error}</p>}
      <button type="submit" disabled={submitting || !text.trim()}>
        {submitting ? 'Запуск...' : 'Запустить проверку'}
      </button>
    </form>
  );
}
