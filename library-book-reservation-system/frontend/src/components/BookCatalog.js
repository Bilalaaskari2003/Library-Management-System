'use client';

import { useMemo, useState } from 'react';
import BookCard from './BookCard';

export default function BookCatalog({ initialBooks }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [availability, setAvailability] = useState('All');
  const [sortBy, setSortBy] = useState('title-asc');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(initialBooks.map((b) => b.category))).sort();
    return ['All', ...unique];
  }, [initialBooks]);

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = initialBooks.filter((book) => {
      const matchesQuery =
        !q ||
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.isbn.toLowerCase().includes(q);
      const matchesCat = category === 'All' || book.category === category;
      const matchesAvail =
        availability === 'All' ||
        (availability === 'Available' && book.availableCopies > 0) ||
        (availability === 'OutOfStock' && book.availableCopies === 0);
      return matchesQuery && matchesCat && matchesAvail;
    });

    list.sort((a, b) => {
      if (sortBy === 'title-asc') return a.title.localeCompare(b.title);
      if (sortBy === 'title-desc') return b.title.localeCompare(a.title);
      if (sortBy === 'copies-desc') return b.availableCopies - a.availableCopies;
      return 0;
    });

    return list;
  }, [initialBooks, search, category, availability, sortBy]);

  return (
    <>
      <div className="toolbar">
        <input
          type="search"
          className="input"
          placeholder="Search by title, author, or ISBN..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat === 'All' ? 'All Categories' : cat}
            </option>
          ))}
        </select>
        <select className="select" value={availability} onChange={(e) => setAvailability(e.target.value)}>
          <option value="All">All Availability</option>
          <option value="Available">Available Only</option>
          <option value="OutOfStock">Out of Stock</option>
        </select>
        <select className="select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="title-asc">Sort: Title (A-Z)</option>
          <option value="title-desc">Sort: Title (Z-A)</option>
          <option value="copies-desc">Sort: Most Available</option>
        </select>
      </div>

      {filteredBooks.length === 0 ? (
        <div className="card">
          <p style={{ margin: 0 }}>No books match your search criteria.</p>
        </div>
      ) : (
        <div className="card-grid">
          {filteredBooks.map((book) => (
            <BookCard key={book._id} book={book} />
          ))}
        </div>
      )}
    </>
  );
}
