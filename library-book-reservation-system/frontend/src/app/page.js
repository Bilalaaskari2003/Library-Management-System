import BookCatalog from '../components/BookCatalog';

// Section D.1: Show books using Incremental Static Regeneration (ISR)
export const revalidate = 60;

async function fetchBooks() {
  const apiUrl = process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
  try {
    const res = await fetch(`${apiUrl}/books?limit=50&sortBy=title&order=asc`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data || [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const books = await fetchBooks();

  return (
    <section>
      <div className="hero">
        <h1>University Library Catalog</h1>
        <p>
          Search books by title, author, or ISBN, check live copy availability, and reserve books online.
          Librarians can approve, issue, comment on, and manage all reservations.
        </p>
      </div>

      <BookCatalog initialBooks={books} />
    </section>
  );
}
