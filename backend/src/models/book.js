/** Book model: input validation + availability decoration. */
import { optionalString, requireInt, requireString } from '../utils/validation.js';

export const BOOK_CATEGORIES = ['Fiction', 'Children', 'History', 'Science', 'Technology', 'Poetry', 'Other'];

/** Validate and normalise create/update payloads for a book. */
export function parseBookInput(body) {
  const category = optionalString(body, 'category', 'Other');
  return {
    title: requireString(body, 'title'),
    author: requireString(body, 'author'),
    isbn: optionalString(body, 'isbn'),
    category: BOOK_CATEGORIES.includes(category) ? category : 'Other',
    language: optionalString(body, 'language', 'Bangla'),
    publishedYear: requireInt(body, 'publishedYear', { min: 1000, max: 2100 }),
    copies: requireInt(body, 'copies', { min: 0, max: 10000 }),
    shelf: optionalString(body, 'shelf'),
  };
}

/** Copies currently out on active loans. */
export function copiesOnLoan(loans, bookId) {
  return loans.filter((loan) => loan.bookId === bookId && loan.status === 'active').length;
}

/** Book as the API returns it, with live availability numbers. */
export function presentBook(book, loans) {
  const onLoan = copiesOnLoan(loans, book.id);
  return { ...book, onLoan, availableCopies: Math.max(0, book.copies - onLoan) };
}
