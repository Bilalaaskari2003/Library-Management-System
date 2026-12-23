'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { registerAction } from '../actions/reservations';

const initialState = { ok: false, message: '' };

export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState(registerAction, initialState);

  return (
    <section style={{ maxWidth: '440px', margin: '2rem auto' }}>
      <form action={formAction} className="card">
        <h1 style={{ margin: '0 0 0.25rem' }}>Sign Up</h1>
        <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--muted)' }}>
          Create a student or librarian account.
        </p>

        {state.message && (
          <div className={state.ok ? 'alert-success' : 'alert-error'}>{state.message}</div>
        )}

        <label htmlFor="name" style={{ fontWeight: 600, fontSize: '0.9rem' }}>Full Name</label>
        <input id="name" name="name" type="text" required minLength={2} className="input" placeholder="Sara Ahmed" />

        <label htmlFor="email" style={{ fontWeight: 600, fontSize: '0.9rem' }}>Email</label>
        <input id="email" name="email" type="email" required className="input" placeholder="sara@university.edu" />

        <label htmlFor="password" style={{ fontWeight: 600, fontSize: '0.9rem' }}>Password</label>
        <input id="password" name="password" type="password" required minLength={6} className="input" />

        <label htmlFor="role" style={{ fontWeight: 600, fontSize: '0.9rem' }}>Role</label>
        <select id="role" name="role" defaultValue="student" className="select">
          <option value="student">Student</option>
          <option value="librarian">Librarian</option>
        </select>

        <label htmlFor="studentId" style={{ fontWeight: 600, fontSize: '0.9rem' }}>Student ID (optional)</label>
        <input id="studentId" name="studentId" type="text" className="input" placeholder="STU-2026-101" />

        <button type="submit" className="btn" disabled={isPending}>
          {isPending ? 'Creating account...' : 'Create Account'}
        </button>

        {state.ok ? (
          <Link href="/" className="btn btn-secondary">Browse Books</Link>
        ) : (
          <p style={{ margin: '0.4rem 0 0', fontSize: '0.9rem', textAlign: 'center' }}>
            Already have an account?{' '}
            <Link href="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Sign In
            </Link>
          </p>
        )}
      </form>
    </section>
  );
}
