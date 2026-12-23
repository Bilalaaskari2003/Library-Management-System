import Link from 'next/link';
import { cookies } from 'next/headers';
import { logoutAction } from '../app/actions/reservations';

export default async function Navbar() {
  const cookieStore = await cookies();
  const isLoggedIn = Boolean(cookieStore.get('accessToken')?.value);
  const role = cookieStore.get('userRole')?.value;
  const userName = cookieStore.get('userName')?.value;

  return (
    <nav className="nav">
      <div className="nav-inner">
        <Link href="/" className="brand">
          University Library
        </Link>
        <div className="nav-links">
          <Link href="/" className="nav-link">Books</Link>
          <Link href="/reservations" className="nav-link">
            {role === 'librarian' ? 'Manage Reservations' : 'My Reservations'}
          </Link>
          {role === 'librarian' && (
            <Link href="/librarian/books" className="nav-link">Manage Books</Link>
          )}
          {isLoggedIn ? (
            <>
              <span className="badge">
                {userName ? `${userName} (${role})` : role}
              </span>
              <form action={logoutAction}>
                <button type="submit" className="btn btn-secondary" style={{ padding: '0.4rem 0.75rem' }}>
                  Logout
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/register" className="nav-link">Sign Up</Link>
              <Link href="/login" className="btn">Login</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
