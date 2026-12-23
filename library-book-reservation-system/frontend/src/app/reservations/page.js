import Link from 'next/link';
import { cookies } from 'next/headers';
import ReservationFilter from '../../components/ReservationFilter';
import LibrarianReservationControls from '../../components/LibrarianReservationControls';
import { cancelReservationAction } from '../actions/reservations';

// Section D.1: Rendered on each request (SSR)
export const dynamic = 'force-dynamic';

const STEPS = ['Requested', 'Approved', 'Issued', 'Returned'];

async function fetchReservations(token, status) {
  if (!token) return { unauthenticated: true, items: [] };
  const apiUrl = process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  const res = await fetch(`${apiUrl}/reservations${query}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (!res.ok) return { unauthenticated: res.status === 401, items: [] };
  const json = await res.json();
  return { unauthenticated: false, items: json.data || [] };
}

export default async function ReservationsPage({ searchParams }) {
  const resolvedParams = await searchParams;
  const status = resolvedParams?.status;
  const cookieStore = await cookies();
  const token = cookieStore.get('accessToken')?.value;
  const role = cookieStore.get('userRole')?.value;

  const { unauthenticated, items } = await fetchReservations(token, status);

  return (
    <section>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.75rem' }}>
        <div>
          <h1 style={{ margin: '0 0 0.25rem' }}>
            {role === 'librarian' ? 'Manage All Reservations' : 'My Book Reservations'}
          </h1>
          <p style={{ margin: 0, color: 'var(--muted)' }}>
            {role === 'librarian'
              ? 'Approve, issue (when copies are available), mark returned, and leave comments on student requests.'
              : 'Track your reservation progress in real time: Requested -> Approved -> Issued -> Returned.'}
          </p>
        </div>
        {role === 'librarian' && (
          <Link href="/librarian/books" className="btn">Manage Books</Link>
        )}
      </div>

      <ReservationFilter />

      {unauthenticated ? (
        <div className="card">
          <p>Please sign in to view or manage reservations.</p>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link href="/login" className="btn">Login</Link>
            <Link href="/register" className="btn btn-secondary">Sign Up</Link>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="card">
          <p style={{ margin: 0 }}>No reservations found for this filter.</p>
        </div>
      ) : (
        <div className="card-grid">
          {items.map((item) => {
            const currentStepIdx = STEPS.indexOf(item.status);
            return (
              <article key={item._id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className={`badge badge-${item.status}`}>{item.status}</span>
                  <small style={{ color: 'var(--muted)' }}>
                    Copies avail: <strong>{item.book?.availableCopies ?? '-'}</strong>
                  </small>
                </div>

                <h3 style={{ margin: '0.25rem 0 0' }}>{item.book?.title || 'Book'}</h3>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--muted)' }}>
                  Student: <strong>{item.user?.name}</strong> ({item.user?.studentId || item.user?.email})
                </p>

                <div className="stepper">
                  {STEPS.map((step, idx) => (
                    <span key={step} className={`step-pill ${idx <= currentStepIdx ? 'active' : ''}`}>
                      {step}
                    </span>
                  ))}
                </div>

                {item.notes && (
                  <p style={{ margin: 0, fontSize: '0.88rem' }}>
                    <strong>Student Note:</strong> {item.notes}
                  </p>
                )}

                {item.librarianComment && (
                  <div className="comment-box">
                    <strong>Librarian Comment:</strong> {item.librarianComment}
                  </div>
                )}

                <small style={{ color: 'var(--muted)' }}>
                  Requested: {new Date(item.requestedAt).toLocaleString()}
                </small>

                {role === 'librarian' ? (
                  <LibrarianReservationControls reservation={item} />
                ) : (
                  item.status === 'Requested' && (
                    <form action={cancelReservationAction} style={{ marginTop: '0.3rem' }}>
                      <input type="hidden" name="reservationId" value={item._id} />
                      <button type="submit" className="btn btn-danger" style={{ width: '100%' }}>
                        Cancel Request
                      </button>
                    </form>
                  )
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
