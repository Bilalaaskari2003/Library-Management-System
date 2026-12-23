'use client';

import { useActionState } from 'react';
import { updateReservationStatusAction } from '../app/actions/reservations';

const NEXT_STATUS = {
  Requested: 'Approved',
  Approved: 'Issued',
  Issued: 'Returned',
  Returned: null,
};

const ACTION_LABEL = {
  Approved: 'Approve Request',
  Issued: 'Issue Book',
  Returned: 'Mark as Returned',
};

const initialState = { ok: false, message: '' };

export default function LibrarianReservationControls({ reservation }) {
  const [state, formAction, isPending] = useActionState(updateReservationStatusAction, initialState);
  const nextStatus = NEXT_STATUS[reservation.status];
  const noCopyToIssue = nextStatus === 'Issued' && (reservation.book?.availableCopies ?? 0) <= 0;

  if (!nextStatus) {
    return (
      <div style={{ fontSize: '0.85rem', color: 'var(--success)', fontWeight: 600 }}>
        Completed (Returned)
      </div>
    );
  }

  return (
    <form action={formAction} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.4rem' }}>
      {state.message && (
        <div className={state.ok ? 'alert-success' : 'alert-error'} style={{ padding: '0.45rem 0.7rem', fontSize: '0.85rem' }}>
          {state.message}
        </div>
      )}
      <input type="hidden" name="reservationId" value={reservation._id} />
      <input type="hidden" name="status" value={nextStatus} />
      <input
        type="text"
        name="librarianComment"
        className="input"
        placeholder="Add librarian comment (optional)..."
        defaultValue={reservation.librarianComment || ''}
        maxLength={500}
      />
      <button
        type="submit"
        className={`btn ${nextStatus === 'Returned' ? 'btn-success' : ''}`}
        disabled={isPending || noCopyToIssue}
      >
        {isPending ? 'Updating...' : ACTION_LABEL[nextStatus]}
      </button>
      {noCopyToIssue && (
        <small style={{ color: 'var(--danger)', fontWeight: 500 }}>
          Cannot issue: 0 copies available right now.
        </small>
      )}
    </form>
  );
}
