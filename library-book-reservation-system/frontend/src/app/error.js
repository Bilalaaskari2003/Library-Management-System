'use client';

export default function GlobalError({ error, reset }) {
  return (
    <div className="card">
      <h2>Something went wrong</h2>
      <p style={{ color: 'var(--danger)' }}>{error?.message || 'An unexpected error occurred.'}</p>
      <button className="btn" onClick={() => reset()} style={{ width: 'fit-content' }}>
        Try again
      </button>
    </div>
  );
}
