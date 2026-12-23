'use client';

import { useActionState } from 'react';
import { reserveBookAction } from '../app/actions/reservations';

const initialState = { ok: false, message: '' };

export default function ReserveForm({ bookId, availableCopies }) {
  const [state, formAction, isPending] = useActionState(reserveBookAction, initialState);

  return (
    <form action={formAction} className="card" style={{ marginTop: '1.25rem' }}>
      <h3 style={{ margin: 0 }}>Reserve This Book</h3>
      {state.message && (
        <div className={state.ok ? 'alert-success' : 'alert-error'}>{state.message}</div>
      )}
      <input type="hidden" name="bookId" value={bookId} />
      <label htmlFor="notes" style={{ fontWeight: 600, fontSize: '0.9rem' }}>
        Student Note (optional, max 500 chars)
      </label>
      <textarea
        id="notes"
        name="notes"
        rows={3}
        maxLength={500}
        className="textarea"
        placeholder="e.g., Needed for semester project or exam prep"
      />
      <button type="submit" className="btn" disabled={isPending} style={{ width: 'fit-content' }}>
        {isPending ? 'Submitting...' : 'Submit Reservation'}
      </button>
      {availableCopies === 0 && (
        <small style={{ color: 'var(--danger)' }}>
          0 copies are currently available. You may submit a request, but the librarian cannot issue it until a copy is returned.
        </small>
      )}
    </form>
  );
}
