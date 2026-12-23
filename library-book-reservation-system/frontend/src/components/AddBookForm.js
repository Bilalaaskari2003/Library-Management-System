'use client';

import { useActionState } from 'react';
import { createBookAction } from '../app/actions/reservations';

const initialState = { ok: false, message: '' };

export default function AddBookForm() {
  const [state, formAction, isPending] = useActionState(createBookAction, initialState);

  return (
    <form action={formAction} className="card" style={{ marginBottom: '1.5rem' }}>
      <h2 style={{ margin: 0 }}>Add New Book</h2>
      {state.message && (
        <div className={state.ok ? 'alert-success' : 'alert-error'}>{state.message}</div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
        <input name="title" className="input" placeholder="Book Title *" required />
        <input name="author" className="input" placeholder="Author *" required />
        <input name="isbn" className="input" placeholder="ISBN *" required />
        <input name="category" className="input" placeholder="Category (e.g. Computer Science) *" required />
        <input name="publishedYear" type="number" className="input" placeholder="Published Year" min={1450} max={2100} />
        <input name="totalCopies" type="number" className="input" placeholder="Total Copies *" min={1} required />
      </div>
      <textarea name="description" rows={2} className="textarea" placeholder="Short description (optional)" />
      <button type="submit" className="btn" disabled={isPending} style={{ width: 'fit-content' }}>
        {isPending ? 'Adding...' : 'Add Book to Catalog'}
      </button>
    </form>
  );
}
