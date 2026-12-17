/** Book catalogue endpoints: list (search/filter), CRUD. */
import { parseBookInput, presentBook } from '../models/book.js';
import { assertNoActiveLoans } from '../services/libraryService.js';
import { conflict, notFound } from '../utils/http.js';

export function listBooks({ store, query }) {
  const search = (query.get('search') || '').toLowerCase();
  const category = query.get('category') || '';
  const availability = query.get('availability') || ''; // "available" | "unavailable" | ""
  let books = store.data.books.map((book) => presentBook(book, store.data.loans));
  if (search) {
    books = books.filter((book) =>
      [book.title, book.author, book.isbn].join(' ').toLowerCase().includes(search),
    );
  }
  if (category) books = books.filter((book) => book.category === category);
  if (availability === 'available') books = books.filter((book) => book.availableCopies > 0);
  if (availability === 'unavailable') books = books.filter((book) => book.availableCopies === 0);
  return { status: 200, data: books };
}

export function getBook({ store, params }) {
  const book = store.find('books', params.id);
  if (!book) throw notFound('Book not found');
  return { status: 200, data: presentBook(book, store.data.loans) };
}

export function createBook({ store, body }) {
  const input = parseBookInput(body);
  if (input.isbn && store.data.books.some((book) => book.isbn === input.isbn)) {
    throw conflict('A book with this ISBN already exists');
  }
  const book = store.insert('books', { id: store.nextId('book'), ...input });
  return { status: 201, data: presentBook(book, store.data.loans) };
}

export function updateBook({ store, params, body }) {
  const book = store.find('books', params.id);
  if (!book) throw notFound('Book not found');
  const input = parseBookInput(body);
  if (
    input.isbn &&
    store.data.books.some((other) => other.id !== book.id && other.isbn === input.isbn)
  ) {
    throw conflict('A book with this ISBN already exists');
  }
  Object.assign(book, input);
  store.save();
  return { status: 200, data: presentBook(book, store.data.loans) };
}

export function deleteBook({ store, params }) {
  const book = store.find('books', params.id);
  if (!book) throw notFound('Book not found');
  assertNoActiveLoans(store, 'bookId', book.id, 'book');
  store.remove('books', book.id);
  return { status: 200, data: { deleted: book.id } };
}
