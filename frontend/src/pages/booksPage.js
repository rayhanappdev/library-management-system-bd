/** Books page: search/filter, add, edit, delete catalogue entries. */
import { renderLayout } from '../components/layout.js';
import { confirmModal, openModal } from '../components/modal.js';
import { toast, toastError } from '../components/toast.js';
import { api } from '../services/api.js';
import { emptyHtml, errorHtml, formValues, loadingHtml, qs } from '../utils/dom.js';
import { escapeHtml } from '../utils/format.js';

const CATEGORIES = ['Fiction', 'Children', 'History', 'Science', 'Technology', 'Poetry', 'Other'];

function bookFormHtml(book = {}) {
  const value = (key, fallback = '') => escapeHtml(book[key] ?? fallback);
  return `
    <div class="form-grid">
      <div class="field full">
        <label for="f-title">Title *</label>
        <input class="input" id="f-title" name="title" required value="${value('title')}"
               placeholder="e.g. পথের পাঁচালী" />
      </div>
      <div class="field">
        <label for="f-author">Author *</label>
        <input class="input" id="f-author" name="author" required value="${value('author')}" />
      </div>
      <div class="field">
        <label for="f-isbn">ISBN</label>
        <input class="input" id="f-isbn" name="isbn" value="${value('isbn')}" />
      </div>
      <div class="field">
        <label for="f-category">Category</label>
        <select class="input" id="f-category" name="category">
          ${CATEGORIES.map(
            (category) =>
              `<option ${category === book.category ? 'selected' : ''}>${category}</option>`,
          ).join('')}
        </select>
      </div>
      <div class="field">
        <label for="f-language">Language</label>
        <select class="input" id="f-language" name="language">
          ${['Bangla', 'English', 'Other']
            .map(
              (language) =>
                `<option ${language === (book.language || 'Bangla') ? 'selected' : ''}>${language}</option>`,
            )
            .join('')}
        </select>
      </div>
      <div class="field">
        <label for="f-year">Published year *</label>
        <input class="input" id="f-year" name="publishedYear" type="number" required
               min="1000" max="2100" value="${value('publishedYear', new Date().getFullYear())}" />
      </div>
      <div class="field">
        <label for="f-copies">Copies *</label>
        <input class="input" id="f-copies" name="copies" type="number" required
               min="0" value="${value('copies', 1)}" />
      </div>
      <div class="field">
        <label for="f-shelf">Shelf</label>
        <input class="input" id="f-shelf" name="shelf" value="${value('shelf')}" placeholder="A-01" />
      </div>
    </div>`;
}

export async function renderBooksPage() {
  const content = renderLayout({
    title: 'Books',
    subtitle: 'Catalogue, availability and shelf locations',
    activeHash: '#/books',
  });
  content.innerHTML = `
    <div class="card">
      <div class="toolbar">
        <input class="input search-input" id="book-search" type="search"
               placeholder="🔍 Search by title, author or ISBN…" aria-label="Search books" />
        <select class="input" id="book-category" aria-label="Filter by category">
          <option value="">All categories</option>
          ${CATEGORIES.map((category) => `<option>${category}</option>`).join('')}
        </select>
        <select class="input" id="book-availability" aria-label="Filter by availability">
          <option value="">All availability</option>
          <option value="available">Available</option>
          <option value="unavailable">All copies out</option>
        </select>
        <span class="spacer"></span>
        <button class="btn btn-primary" id="add-book" type="button">＋ Add book</button>
      </div>
      <div id="books-result">${loadingHtml('Loading books…')}</div>
    </div>`;

  const result = qs('#books-result', content);
  let booksById = new Map();
  let searchTimer;

  async function load() {
    result.innerHTML = loadingHtml('Loading books…');
    try {
      const books = await api.books({
        search: qs('#book-search', content).value.trim(),
        category: qs('#book-category', content).value,
        availability: qs('#book-availability', content).value,
      });
      booksById = new Map(books.map((book) => [book.id, book]));
      if (!books.length) {
        result.innerHTML = emptyHtml(
          'No books found',
          'Try a different search, or add a new title to the catalogue.',
        );
        return;
      }
      result.innerHTML = `
        <div class="table-wrap"><table>
          <thead>
            <tr><th>Title</th><th>Category</th><th>Shelf</th><th>Copies</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            ${books
              .map(
                (book) => `
              <tr>
                <td>
                  <span class="cell-title">${escapeHtml(book.title)}</span><br />
                  <span class="cell-sub">${escapeHtml(book.author)} · ${book.publishedYear} · ${escapeHtml(book.language)}</span>
                </td>
                <td><span class="badge">${escapeHtml(book.category)}</span></td>
                <td>${escapeHtml(book.shelf || '—')}</td>
                <td>${book.availableCopies} / ${book.copies}</td>
                <td>${
                  book.availableCopies > 0
                    ? '<span class="badge green">Available</span>'
                    : '<span class="badge red">All out</span>'
                }</td>
                <td style="white-space:nowrap">
                  <button class="btn btn-ghost btn-sm" data-edit="${book.id}" type="button">✏️ Edit</button>
                  <button class="btn btn-ghost btn-sm" data-delete="${book.id}" type="button">🗑️</button>
                </td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table></div>`;
      result.querySelectorAll('[data-edit]').forEach((button) =>
        button.addEventListener('click', () => editBook(booksById.get(button.dataset.edit))),
      );
      result.querySelectorAll('[data-delete]').forEach((button) =>
        button.addEventListener('click', () => deleteBook(booksById.get(button.dataset.delete))),
      );
    } catch (error) {
      result.innerHTML = errorHtml(escapeHtml(error.message));
      qs('[data-action="retry"]', result)?.addEventListener('click', load);
    }
  }

  async function editBook(book) {
    const isNew = !book;
    const saved = await openModal({
      title: isNew ? 'Add a new book' : `Edit “${book.title}”`,
      bodyHtml: bookFormHtml(book),
      submitLabel: isNew ? 'Add book' : 'Save changes',
      onSubmit: async (form) => {
        const values = formValues(form);
        const payload = {
          ...values,
          publishedYear: Number(values.publishedYear),
          copies: Number(values.copies),
        };
        if (isNew) await api.createBook(payload);
        else await api.updateBook(book.id, payload);
      },
    });
    if (saved) {
      toast(isNew ? 'Book added to the catalogue.' : 'Book updated.');
      load();
    }
  }

  async function deleteBook(book) {
    const confirmed = await confirmModal({
      title: 'Delete book?',
      message: `“${book.title}” will be removed from the catalogue. Books with active loans cannot be deleted.`,
      confirmLabel: 'Delete',
    });
    if (!confirmed) return;
    try {
      await api.deleteBook(book.id);
      toast('Book deleted.');
      load();
    } catch (error) {
      toastError(error);
    }
  }

  qs('#add-book', content).addEventListener('click', () => editBook(null));
  qs('#book-search', content).addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(load, 300);
  });
  qs('#book-category', content).addEventListener('change', load);
  qs('#book-availability', content).addEventListener('change', load);
  load();
}
