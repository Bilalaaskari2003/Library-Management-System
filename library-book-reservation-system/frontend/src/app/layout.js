import './globals.css';
import Navbar from '../components/Navbar';

export const metadata = {
  title: 'University Library Book Reservation System',
  description: 'Search books, reserve copies, and manage library reservations.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
