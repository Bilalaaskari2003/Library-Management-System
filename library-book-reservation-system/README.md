# Library Book Reservation System

A full-stack **Library Book Reservation System** built for **Advanced Web Technologies — Assignment 3**, featuring an **Express.js + MongoDB (Mongoose)** REST API (`/api/v1`) and a **Next.js (App Router)** frontend.

## Key Workflows
- **Student Flow** (log in or sign up as `student`):
  - Search books by title, author, or ISBN, filter by category/availability, and sort (`/`)
  - View book details and submit a reservation with notes via a Next.js Server Action (`/books/[id]`)
  - Track personal reservations on `/reservations`, filter by status, and read librarian comments
- **Librarian Flow** (log in as `librarian`):
  - View all student reservation requests on `/reservations`
  - Add comments and advance reservations strictly in order: `Requested -> Approved -> Issued -> Returned`
  - System blocks `Issued` when `availableCopies === 0`
  - Manage book inventory (add, edit copies, delete) and view unreturned books by category aggregation on `/librarian/books`

## Getting Started

### 1. Backend Setup
```bash
cd backend
npm install
npm run seed   # Seeds sample librarian, student, books, and reservations
npm run dev    # Starts Express API on http://localhost:5000
```
- Swagger UI: `http://localhost:5000/api-docs`

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev    # Starts Next.js on http://localhost:3000
```

### 3. Demo Accounts (from `npm run seed`)
- **Librarian**: `librarian@university.edu` / `Librarian@123`
- **Student**: `student@university.edu` / `Student@123`
