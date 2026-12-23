import Link from 'next/link';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import ReserveForm from '../../../components/ReserveForm';

async function getBook(id) {
  const apiUrl = process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
  try {
    const res = await fetch(`${apiUrl}/books/${id}`, { next: { revalidate: 60 } });
    if (res.status === 404 || res.status === 400) return null;
    if (!res.ok) throw new Error('Failed to load book details');
    const json = await res.json();
    return json.data;
  } catch {
    return null;
  }
}

export default async function BookDetailPage({ params }) {
  const { id } = await params;
  const book = await getBook(id);

  if (!book) notFound();

  const cookieStore = await cookies();
  const role = cookieStore.get('userRole')?.value;
  const isAvailable = book.availableCopies > 0;

  return (
    <section>
      <Link href="/" style={{ color: 'var(--primary)', fontWeight: 600 }}>
        &larr; Back to Catalog
      </Link>
      <div className="card" style={{ marginTop: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span className="badge">{book.category}</span>
          <span className={`badge ${isAvailable ? 'badge-available' : 'badge-unavailable'}`}>
            {isAvailable ? `${book.availableCopies} Available` : 'Out of Stock'}
          </span>
        </div>
        <h1 style={{ margin: '0.25rem 0' }}>{book.title}</h1>
        <p style={{ margin: 0, color: 'var(--muted)' }}>
          Author: <strong>{book.author}</strong> | ISBN: {book.isbn}
          {book.publishedYear ? ` | Year: ${book.publishedYear}` : ''}
        </p>
        <p>{book.description || 'No description provided.'}</p>
        <p style={{ margin: 0 }}>
          Available Copies: <strong>{book.availableCopies}</strong> of {book.totalCopies}
        </p>
      </div>

      {role === 'student' ? (
        <ReserveForm bookId={book._id} availableCopies={book.availableCopies} />
      ) : role === 'librarian' ? (
        <div className="card" style={{ marginTop: '1.25rem' }}>
          <h3 style={{ margin: 0 }}>Librarian Actions</h3>
          <p style={{ margin: 0, color: 'var(--muted)' }}>
            Librarians manage book inventory and student reservation requests rather than placing reservations.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
            <Link href="/reservations" className="btn">Manage Reservations</Link>
            <Link href="/librarian/books" className="btn btn-secondary">Manage Books</Link>
          </div>
        </div>
      ) : (
        <div className="card" style={{ marginTop: '1.25rem' }}>
          <h3 style={{ margin: 0 }}>Want to Reserve This Book?</h3>
          <p style={{ margin: 0, color: 'var(--muted)' }}>
            Please sign in with a student account to submit a reservation request.
          </p>
          <Link href="/login" className="btn" style={{ width: 'fit-content' }}>
            Sign In as Student
          </Link>
        </div>
      )}
    </section>
  );
}
