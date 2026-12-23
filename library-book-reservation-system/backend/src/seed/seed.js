require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const User = require('../models/User');
const Book = require('../models/Book');
const { Reservation } = require('../models/Reservation');

async function seed() {
  await connectDB(process.env.MONGODB_URI);
  await Promise.all([User.deleteMany({}), Book.deleteMany({}), Reservation.deleteMany({})]);

  const [librarianHash, studentHash] = await Promise.all([
    bcrypt.hash('Librarian@123', 12),
    bcrypt.hash('Student@123', 12),
  ]);

  const [librarian, student] = await User.create([
    { name: 'Ayesha Khan', email: 'librarian@university.edu', passwordHash: librarianHash, role: 'librarian' },
    { name: 'Ali Raza', email: 'student@university.edu', passwordHash: studentHash, role: 'student', studentId: 'STU-2026-042' },
  ]);

  const books = await Book.create([
    {
      title: 'Designing Data-Intensive Applications',
      author: 'Martin Kleppmann',
      isbn: '978-1449373320',
      category: 'Computer Science',
      description: 'The big ideas behind reliable, scalable, and maintainable distributed systems.',
      publishedYear: 2017,
      totalCopies: 4,
      availableCopies: 3,
    },
    {
      title: 'Clean Code',
      author: 'Robert C. Martin',
      isbn: '978-0132350884',
      category: 'Software Engineering',
      description: 'A handbook of agile software craftsmanship.',
      publishedYear: 2008,
      totalCopies: 3,
      availableCopies: 3,
    },
    {
      title: 'Introduction to Algorithms',
      author: 'Thomas H. Cormen',
      isbn: '978-0262046305',
      category: 'Computer Science',
      description: 'Comprehensive textbook covering data structures and algorithms.',
      publishedYear: 2022,
      totalCopies: 2,
      availableCopies: 0,
    },
    {
      title: 'Database System Concepts',
      author: 'Abraham Silberschatz',
      isbn: '978-0078022159',
      category: 'Databases',
      description: 'Core concepts of relational and NoSQL database management systems.',
      publishedYear: 2019,
      totalCopies: 5,
      availableCopies: 5,
    },
    {
      title: 'Web Engineering & Next.js Patterns',
      author: 'Dan Abramov',
      isbn: '978-1098143201',
      category: 'Web Development',
      description: 'Modern server-rendered React, ISR, and Server Actions architecture.',
      publishedYear: 2024,
      totalCopies: 4,
      availableCopies: 2,
    },
    {
      title: 'Operating System Concepts',
      author: 'Greg Gagne',
      isbn: '978-1119456339',
      category: 'Computer Science',
      description: 'Processes, concurrency, memory management, and file systems.',
      publishedYear: 2021,
      totalCopies: 3,
      availableCopies: 1,
    },
  ]);

  await Reservation.create([
    {
      user: student._id,
      book: books[0]._id,
      status: 'Issued',
      notes: 'Needed for distributed systems lab',
      librarianComment: 'Issued for 14 days. Please return by end of month.',
      requestedAt: new Date(Date.now() - 86400000 * 3),
      approvedAt: new Date(Date.now() - 86400000 * 2),
      issuedAt: new Date(Date.now() - 86400000),
    },
    {
      user: student._id,
      book: books[1]._id,
      status: 'Requested',
      notes: 'Preparing for viva',
      librarianComment: '',
      requestedAt: new Date(),
    },
  ]);

  console.log('Database seeded successfully!');
  console.log('Librarian:', librarian.email, '/ Librarian@123');
  console.log('Student:', student.email, '/ Student@123');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
