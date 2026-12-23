import Link from 'next/link';
import { cookies } from 'next/headers';
import AddBookForm from '../../../components/AddBookForm';
import { deleteBookAction } from '../../actions/reservations';

export const dynamic = 'force-dynamic';

async function fetchDashboardData() {
  const apiUrl = process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
  const [booksRes, statsRes] = await Promise.all([
    fetch(`${apiUrl}/books?limit=50&sortBy=createdAt&order=desc`, { cache: 'no-store' }),
    fetch(`${apiUrl}/books/stats/unreturned-by-category`, { cache: 'no-store' }),
  ]);
  const booksJson = booksRes.ok ? await booksRes.json() : { data: [] };
  const statsJson = statsRes.ok ? await statsRes.json() : { data: [] };
  return { books: booksJson.data || [], stats: statsJson.data || [] };
}

export default async function LibrarianBooksPage() {
  const cookieStore = await cookies();
  const role = cookieStore.get('userRole')?.value;

  if (role !== 'librarian') {
    return (
      <div className="card">
        <h2>Librarian Access Required</h2>
        <p>Please log in with a librarian account to manage books.</p>
        <Link href="/login" className="btn" style={{ width: 'fit-content' }}>Go to Login</Link>
      </div>
    );
  }

  const { books, stats } = await fetchDashboardData();

  return (
    <section>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ margin: 0 }}>Librarian Book Management</h1>
          <p style={{ margin: 0, color: 'var(--muted)' }}>Add or remove books and monitor unreturned counts by category.</p>
        </div>
        <Link href="/reservations" className="btn btn-secondary">View Reservations</Link>
      </div>

      {stats.length > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ margin: 0 }}>Unreturned Books by Category (MongoDB Aggregation)</h3>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {stats.map((s) => (
              <span key={s.category} className="badge">
                {s.category}: {s.unreturnedCount}
              </span>
            ))}
          </div>
        </div>
      )}

      <AddBookForm />

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th>Category</th>
              <th>ISBN</th>
              <th>Available / Total</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {books.map((book) => (
              <tr key={book._id}>
                <td><strong>{book.title}</strong></td>
                <td>{book.author}</td>
                <td>{book.category}</td>
                <td>{book.isbn}</td>
                <td>{book.availableCopies} / {book.totalCopies}</td>
                <td>
                  <form action={deleteBookAction}>
                    <input type="hidden" name="bookId" value={book._id} />
                    <button type="submit" className="btn btn-danger" style={{ padding: '0.35rem 0.7rem', fontSize: '0.82rem' }}>
                      Delete
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
