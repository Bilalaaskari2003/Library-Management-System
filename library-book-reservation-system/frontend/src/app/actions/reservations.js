'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

const API_URL = process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

// Section D.3: Server Action with validation to reserve a book
export async function reserveBookAction(prevState, formData) {
  const bookId = formData.get('bookId')?.toString().trim();
  const notes = formData.get('notes')?.toString().trim() || '';

  if (!bookId || !/^[a-fA-F0-9]{24}$/.test(bookId)) {
    return { ok: false, message: 'Invalid book identifier.' };
  }
  if (notes.length > 500) {
    return { ok: false, message: 'Notes must be 500 characters or fewer.' };
  }

  const cookieStore = await cookies();
  const token = cookieStore.get('accessToken')?.value;
  if (!token) {
    return { ok: false, message: 'Please log in as a student before reserving a book.' };
  }

  try {
    const res = await fetch(`${API_URL}/reservations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ bookId, notes }),
    });

    const data = await res.json();
    if (!res.ok) {
      return { ok: false, message: data.message || 'Could not create reservation.' };
    }

    revalidatePath('/reservations');
    revalidatePath(`/books/${bookId}`);
    return { ok: true, message: 'Reservation submitted with status: Requested.' };
  } catch {
    return { ok: false, message: 'Unable to reach library API server.' };
  }
}

// Librarian Server Action: advance reservation status & attach comment
export async function updateReservationStatusAction(prevState, formData) {
  const reservationId = formData.get('reservationId')?.toString().trim();
  const status = formData.get('status')?.toString().trim();
  const librarianComment = formData.get('librarianComment')?.toString().trim() || '';

  const cookieStore = await cookies();
  const token = cookieStore.get('accessToken')?.value;
  if (!token) {
    return { ok: false, message: 'Authentication required.' };
  }

  try {
    const res = await fetch(`${API_URL}/reservations/${reservationId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status, librarianComment }),
    });

    const data = await res.json();
    if (!res.ok) {
      return { ok: false, message: data.message || 'Failed to update status.' };
    }

    revalidatePath('/reservations');
    revalidatePath('/');
    revalidatePath('/librarian/books');
    return { ok: true, message: `Updated to ${status}.` };
  } catch {
    return { ok: false, message: 'Unable to reach library API server.' };
  }
}

export async function cancelReservationAction(formData) {
  const reservationId = formData.get('reservationId')?.toString().trim();
  const cookieStore = await cookies();
  const token = cookieStore.get('accessToken')?.value;
  if (!token || !reservationId) return;

  await fetch(`${API_URL}/reservations/${reservationId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  revalidatePath('/reservations');
}

export async function createBookAction(prevState, formData) {
  const cookieStore = await cookies();
  const token = cookieStore.get('accessToken')?.value;
  if (!token) return { ok: false, message: 'Librarian login required.' };

  const payload = {
    title: formData.get('title')?.toString().trim(),
    author: formData.get('author')?.toString().trim(),
    isbn: formData.get('isbn')?.toString().trim(),
    category: formData.get('category')?.toString().trim(),
    description: formData.get('description')?.toString().trim() || '',
    publishedYear: Number(formData.get('publishedYear')) || undefined,
    totalCopies: Number(formData.get('totalCopies')),
  };

  if (!payload.title || !payload.author || !payload.isbn || !payload.category || !payload.totalCopies) {
    return { ok: false, message: 'Please fill in all required book fields.' };
  }

  try {
    const res = await fetch(`${API_URL}/books`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) return { ok: false, message: json.message || 'Failed to add book.' };

    revalidatePath('/');
    revalidatePath('/librarian/books');
    return { ok: true, message: `Book "${json.data.title}" added successfully.` };
  } catch {
    return { ok: false, message: 'Unable to reach library API server.' };
  }
}

export async function deleteBookAction(formData) {
  const bookId = formData.get('bookId')?.toString().trim();
  const cookieStore = await cookies();
  const token = cookieStore.get('accessToken')?.value;
  if (!token || !bookId) return;

  await fetch(`${API_URL}/books/${bookId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  revalidatePath('/');
  revalidatePath('/librarian/books');
}

export async function loginAction(prevState, formData) {
  const email = formData.get('email')?.toString().trim();
  const password = formData.get('password')?.toString();

  if (!email || !password) {
    return { ok: false, message: 'Email and password are required.' };
  }

  try {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const json = await res.json();
    if (!res.ok) return { ok: false, message: json.message || 'Login failed.' };

    const cookieStore = await cookies();
    cookieStore.set('accessToken', json.data.accessToken, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 86400 });
    cookieStore.set('userRole', json.data.user.role, { httpOnly: false, sameSite: 'lax', path: '/', maxAge: 86400 });
    cookieStore.set('userName', json.data.user.name, { httpOnly: false, sameSite: 'lax', path: '/', maxAge: 86400 });

  } catch {
    return { ok: false, message: 'Unable to connect to authentication server.' };
  }
  redirect('/');
}

export async function registerAction(prevState, formData) {
  const name = formData.get('name')?.toString().trim();
  const email = formData.get('email')?.toString().trim();
  const password = formData.get('password')?.toString();
  const role = formData.get('role')?.toString() || 'student';
  const studentId = formData.get('studentId')?.toString().trim();

  if (!name || name.length < 2) return { ok: false, message: 'Name must be at least 2 characters.' };
  if (!email) return { ok: false, message: 'Email is required.' };
  if (!password || password.length < 6) return { ok: false, message: 'Password must be at least 6 characters.' };

  try {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role, ...(studentId ? { studentId } : {}) }),
    });

    const json = await res.json();
    if (!res.ok) return { ok: false, message: json.message || 'Registration failed.' };

    const cookieStore = await cookies();
    cookieStore.set('accessToken', json.data.accessToken, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 86400 });
    cookieStore.set('userRole', json.data.user.role, { httpOnly: false, sameSite: 'lax', path: '/', maxAge: 86400 });
    cookieStore.set('userName', json.data.user.name, { httpOnly: false, sameSite: 'lax', path: '/', maxAge: 86400 });

  } catch {
    return { ok: false, message: 'Unable to connect to authentication server.' };
  }
  redirect('/');
}

export async function logoutAction() {
  const cookieStore = await cookies();
  const token = cookieStore.get('accessToken')?.value;
  if (token) {
    try {
      await fetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {}
  }
  cookieStore.delete('accessToken');
  cookieStore.delete('userRole');
  cookieStore.delete('userName');
  redirect('/login');
}
