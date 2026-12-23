'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { loginAction } from '../actions/reservations';

const initialState = { ok: false, message: '' };

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);

  return (
    <section style={{ maxWidth: '440px', margin: '2rem auto' }}>
      <form action={formAction} className="card">
        <h1 style={{ margin: '0 0 0.25rem' }}>Sign In</h1>
        <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--muted)' }}>
          Log in as a student to reserve books or as a librarian to manage requests.
        </p>

        {state.message && (
          <div className={state.ok ? 'alert-success' : 'alert-error'}>{state.message}</div>
        )}

        <label htmlFor="email" style={{ fontWeight: 600, fontSize: '0.9rem' }}>Email</label>
        <input id="email" name="email" type="email" required className="input" placeholder="student@university.edu" />

        <label htmlFor="password" style={{ fontWeight: 600, fontSize: '0.9rem' }}>Password</label>
        <input id="password" name="password" type="password" required className="input" />

        <button type="submit" className="btn" disabled={isPending}>
          {isPending ? 'Signing in...' : 'Sign In'}
        </button>

        {state.ok ? (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link href="/reservations" className="btn btn-secondary" style={{ flex: 1 }}>
              Reservations
            </Link>
            <Link href="/" className="btn btn-secondary" style={{ flex: 1 }}>
              Books
            </Link>
          </div>
        ) : (
          <p style={{ margin: '0.4rem 0 0', fontSize: '0.9rem', textAlign: 'center' }}>
            Don&apos;t have an account?{' '}
            <Link href="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Sign Up
            </Link>
          </p>
        )}
      </form>
    </section>
  );
}
