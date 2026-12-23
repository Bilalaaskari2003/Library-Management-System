import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="card">
      <h2>404 — Page Not Found</h2>
      <p>The page or resource you requested could not be found.</p>
      <Link href="/" className="btn" style={{ width: 'fit-content' }}>
        Back to Book Catalog
      </Link>
    </div>
  );
}
