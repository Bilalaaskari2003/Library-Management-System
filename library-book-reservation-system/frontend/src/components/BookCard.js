import Link from 'next/link';

export default function BookCard({ book }) {
  const isAvailable = book.availableCopies > 0;

  return (
    <article className="card card-hover">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
        <span className="badge">{book.category}</span>
        <span className={`badge ${isAvailable ? 'badge-available' : 'badge-unavailable'}`}>
          {isAvailable ? `${book.availableCopies} Available` : 'Out of Stock'}
        </span>
      </div>
      <h3 style={{ margin: '0.35rem 0 0', fontSize: '1.1rem' }}>{book.title}</h3>
      <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.92rem' }}>
        by {book.author} {book.publishedYear ? `(${book.publishedYear})` : ''}
      </p>
      <p style={{ margin: '0.2rem 0', fontSize: '0.84rem', color: 'var(--muted)' }}>
        ISBN: {book.isbn} | Total Copies: {book.totalCopies}
      </p>
      <Link href={`/books/${book._id}`} className="btn" style={{ marginTop: 'auto' }}>
        View Book Details
      </Link>
    </article>
  );
}
