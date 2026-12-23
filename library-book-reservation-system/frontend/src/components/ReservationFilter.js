'use client';

import { useRouter, useSearchParams } from 'next/navigation';

const STATUSES = ['All', 'Requested', 'Approved', 'Issued', 'Returned'];

export default function ReservationFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeStatus = searchParams.get('status') || 'All';

  function handleChange(status) {
    const params = new URLSearchParams(searchParams.toString());
    if (status === 'All') params.delete('status');
    else params.set('status', status);
    router.push(`/reservations?${params.toString()}`);
  }

  return (
    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
      {STATUSES.map((st) => (
        <button
          key={st}
          type="button"
          onClick={() => handleChange(st)}
          className={`btn ${activeStatus === st ? '' : 'btn-secondary'}`}
        >
          {st}
        </button>
      ))}
    </div>
  );
}
