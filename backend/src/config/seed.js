/**
 * Seed data written to the JSON database on first run.
 * A Bangladeshi public-library flavour: Bangla and English titles,
 * local members, and a few loans (one already overdue) so the
 * dashboard, fines and charts have something real to show.
 * Loan dates are relative to "today" so the demo never goes stale.
 */
import { createHash } from 'node:crypto';
import { addDays, toIsoDate } from '../utils/dates.js';

export const hashPassword = (password) =>
  createHash('sha256').update(String(password)).digest('hex');

export function buildSeedData(now = new Date()) {
  const day = (offset) => toIsoDate(addDays(now, offset));

  const books = [
    { id: 'book-1', title: 'পথের পাঁচালী', author: 'বিভূতিভূষণ বন্দ্যোপাধ্যায়', isbn: '9789847012001', category: 'Fiction', language: 'Bangla', publishedYear: 1929, copies: 4, shelf: 'A-01' },
    { id: 'book-2', title: 'হাজার বছর ধরে', author: 'জহির রায়হান', isbn: '9789847012002', category: 'Fiction', language: 'Bangla', publishedYear: 1964, copies: 3, shelf: 'A-02' },
    { id: 'book-3', title: 'লালসালু', author: 'সৈয়দ ওয়ালীউল্লাহ', isbn: '9789847012003', category: 'Fiction', language: 'Bangla', publishedYear: 1948, copies: 2, shelf: 'A-03' },
    { id: 'book-4', title: 'চোখের বালি', author: 'রবীন্দ্রনাথ ঠাকুর', isbn: '9789847012004', category: 'Fiction', language: 'Bangla', publishedYear: 1903, copies: 3, shelf: 'A-04' },
    { id: 'book-5', title: 'হিমু', author: 'হুমায়ূন আহমেদ', isbn: '9789847012005', category: 'Fiction', language: 'Bangla', publishedYear: 1990, copies: 5, shelf: 'A-05' },
    { id: 'book-6', title: 'আমার বন্ধু রাশেদ', author: 'মুহম্মদ জাফর ইকবাল', isbn: '9789847012006', category: 'Children', language: 'Bangla', publishedYear: 1994, copies: 4, shelf: 'B-01' },
    { id: 'book-7', title: 'বাংলাদেশের ইতিহাস', author: 'মুনতাসীর মামুন', isbn: '9789847012007', category: 'History', language: 'Bangla', publishedYear: 2008, copies: 2, shelf: 'C-01' },
    { id: 'book-8', title: 'The Alchemist', author: 'Paulo Coelho', isbn: '9780062315007', category: 'Fiction', language: 'English', publishedYear: 1988, copies: 3, shelf: 'D-01' },
    { id: 'book-9', title: 'Clean Code', author: 'Robert C. Martin', isbn: '9780132350884', category: 'Technology', language: 'English', publishedYear: 2008, copies: 2, shelf: 'E-01' },
    { id: 'book-10', title: 'Introduction to Algorithms', author: 'Thomas H. Cormen', isbn: '9780262046305', category: 'Technology', language: 'English', publishedYear: 2022, copies: 2, shelf: 'E-02' },
    { id: 'book-11', title: 'A Brief History of Time', author: 'Stephen Hawking', isbn: '9780553380163', category: 'Science', language: 'English', publishedYear: 1988, copies: 2, shelf: 'F-01' },
    { id: 'book-12', title: 'সেরা সত্যজিৎ', author: 'সত্যজিৎ রায়', isbn: '9789847012012', category: 'Children', language: 'Bangla', publishedYear: 1985, copies: 3, shelf: 'B-02' },
  ];

  const members = [
    { id: 'member-1', name: 'Arif Rahman', email: 'arif.rahman@example.com', phone: '01712345678', address: 'Mirpur, Dhaka', joinedAt: day(-180), active: true },
    { id: 'member-2', name: 'Fatema Begum', email: 'fatema.begum@example.com', phone: '01812345678', address: 'Uttara, Dhaka', joinedAt: day(-150), active: true },
    { id: 'member-3', name: 'Tanvir Hasan', email: 'tanvir.hasan@example.com', phone: '01912345678', address: 'Chattogram', joinedAt: day(-120), active: true },
    { id: 'member-4', name: 'Nusrat Jahan', email: 'nusrat.jahan@example.com', phone: '01612345678', address: 'Sylhet', joinedAt: day(-95), active: true },
    { id: 'member-5', name: 'Shakib Islam', email: 'shakib.islam@example.com', phone: '01512345678', address: 'Khulna', joinedAt: day(-70), active: true },
    { id: 'member-6', name: 'Priya Das', email: 'priya.das@example.com', phone: '01312345678', address: 'Rajshahi', joinedAt: day(-45), active: true },
    { id: 'member-7', name: 'Mehedi Chowdhury', email: 'mehedi.c@example.com', phone: '01412345678', address: 'Barishal', joinedAt: day(-20), active: true },
    { id: 'member-8', name: 'Sharmin Akter', email: 'sharmin.akter@example.com', phone: '01787654321', address: 'Dhanmondi, Dhaka', joinedAt: day(-8), active: true },
  ];

  const loans = [
    // Active, not yet due.
    { id: 'loan-1', bookId: 'book-5', memberId: 'member-1', issuedAt: day(-3), dueDate: day(11), returnedAt: null, fineBdt: 0, status: 'active' },
    { id: 'loan-2', bookId: 'book-9', memberId: 'member-3', issuedAt: day(-6), dueDate: day(8), returnedAt: null, fineBdt: 0, status: 'active' },
    // Active and overdue by 5 days — fine is accruing.
    { id: 'loan-3', bookId: 'book-1', memberId: 'member-2', issuedAt: day(-19), dueDate: day(-5), returnedAt: null, fineBdt: 0, status: 'active' },
    { id: 'loan-4', bookId: 'book-8', memberId: 'member-4', issuedAt: day(-1), dueDate: day(13), returnedAt: null, fineBdt: 0, status: 'active' },
    // Returned on time.
    { id: 'loan-5', bookId: 'book-2', memberId: 'member-5', issuedAt: day(-20), dueDate: day(-6), returnedAt: day(-7), fineBdt: 0, status: 'returned' },
    // Returned 3 days late → 30 BDT fine at the default rate.
    { id: 'loan-6', bookId: 'book-6', memberId: 'member-6', issuedAt: day(-25), dueDate: day(-11), returnedAt: day(-8), fineBdt: 30, status: 'returned' },
    { id: 'loan-7', bookId: 'book-12', memberId: 'member-7', issuedAt: day(-2), dueDate: day(12), returnedAt: null, fineBdt: 0, status: 'active' },
  ];

  return {
    // Seeded librarian account — documented in the README.
    users: [
      { id: 'user-1', username: 'admin', name: 'Head Librarian', role: 'admin', passwordHash: hashPassword('admin123') },
    ],
    books,
    members,
    loans,
  };
}
