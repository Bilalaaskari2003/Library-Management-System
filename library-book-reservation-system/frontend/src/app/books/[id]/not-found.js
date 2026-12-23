import Link from 'next/link';

export default function BookNotFound() {
  return (
    <div className="card">
      <h2>Book Not Found</h2>
      <p>The requested book does not exist in the catalog.</p>
      <Link href="/" className="btn" style={{ width: 'fit-content' }}>Return to Books</Link>
    </div>
  );
}
