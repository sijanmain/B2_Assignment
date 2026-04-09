const API_URL = "http://localhost:3000/api/books";

let allBooks = [];
let filteredBooks = [];
let editingBookId = null;
let featuredIndex = 0;
let featuredInterval = null;

document.addEventListener("DOMContentLoaded", () => {
  setupForm();
  loadBooks();
});

function setupForm() {
  const form = document.getElementById("addBookForm");
  if (form) {
    form.addEventListener("submit", handleFormSubmit);
  }
}

async function loadBooks() {
  renderBooksLoading();
  renderFeaturedLoading();

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("Failed to fetch books");
    }

    allBooks = await response.json();
    filteredBooks = [...allBooks];

    renderBooks(filteredBooks);
    renderFeaturedBook();
    updateStats(allBooks);
    startFeaturedRotation();
  } catch (error) {
    console.error("Error loading books:", error);
    renderBooksError("Error loading books. Make sure the API is running on port 3000.");
    renderFeaturedError("Unable to load featured book.");
    updateStats([]);
  }
}

function searchBooks() {
  const searchInput = document.getElementById("searchInput");
  const query = (searchInput?.value || "").trim().toLowerCase();

  filteredBooks = allBooks.filter((book) =>
    (book.title || "").toLowerCase().includes(query)
  );

  renderBooks(filteredBooks, query);
}

function scrollToCollection() {
  const section = document.getElementById("collectionSection");
  if (section) {
    section.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function goHome() {
  const section = document.getElementById("collectionSection");
  if (section) {
    section.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function focusSearch() {
  const input = document.getElementById("searchInput");
  if (input) {
    input.focus();
    input.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

function renderBooks(books, query = "") {
  const container = document.getElementById("booksContainer");

  if (!container) return;

  if (!Array.isArray(books) || books.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        ${query ? "No books found." : "No books found yet. Add your first book to begin your collection."}
      </div>
    `;
    return;
  }

  container.innerHTML = books.map((book) => createBookCard(book)).join("");
}

function createBookCard(book) {
  const safeTitle = escapeHtml(book.title || "Untitled");
  const safeAuthor = escapeHtml(book.author || "Unknown Author");
  const safeGenre = escapeHtml(book.genre || "Uncategorized");
  const safeYear = book.year_published || "Year unknown";
  const safeDescription = book.description
    ? `${escapeHtml(book.description.slice(0, 120))}${book.description.length > 120 ? "..." : ""}`
    : "No description available.";

  return `
    <div class="book-card" id="book-card-${book.id}">
      <div class="book-title">${safeTitle}</div>
      <div class="book-author">by ${safeAuthor}</div>
      <div class="rating">${getStarRating(book.rating)}</div>

      <div class="book-meta">
        <span class="book-genre">${safeGenre}</span>
        <span class="book-year">${safeYear}</span>
      </div>

      <div class="book-description">${safeDescription}</div>

      <div class="book-actions">
        <button class="edit-btn" onclick="editBook(${book.id})">Edit</button>
        <button class="delete-btn" onclick="deleteBook(${book.id})">Delete</button>
      </div>
    </div>
  `;
}

function renderFeaturedBook() {
  const container = document.getElementById("featuredContainer");

  if (!container) return;

  if (!Array.isArray(allBooks) || allBooks.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        No featured book available.
      </div>
    `;
    return;
  }

  if (featuredIndex >= allBooks.length) {
    featuredIndex = 0;
  }

  const book = allBooks[featuredIndex];
  const safeTitle = escapeHtml(book.title || "Untitled");
  const safeAuthor = escapeHtml(book.author || "Unknown Author");
  const safeGenre = escapeHtml(book.genre || "Uncategorized");
  const safeYear = book.year_published || "Year unknown";
  const safeDescription = book.description
    ? escapeHtml(book.description)
    : "No description available.";

  container.innerHTML = `
    <div class="featured-card" onclick="openFeaturedBook(${book.id})">
      <div>
        <div class="featured-label">Featured Selection</div>
        <div class="featured-title">${safeTitle}</div>
        <div class="featured-author">by ${safeAuthor}</div>
        <div class="rating">${getStarRating(book.rating)}</div>
        <div class="featured-description">${safeDescription}</div>
      </div>

      <div class="featured-side">
        <div class="meta-box">
          <span class="meta-label">Genre</span>
          <span class="meta-value">${safeGenre}</span>
        </div>

        <div class="meta-box">
          <span class="meta-label">Year Published</span>
          <span class="meta-value">${safeYear}</span>
        </div>

        <div class="meta-box">
          <span class="meta-label">Current Slide</span>
          <span class="meta-value">${featuredIndex + 1} of ${allBooks.length}</span>
        </div>

        <div class="featured-hint">
          Click this featured book to jump to it in your collection.
        </div>
      </div>
    </div>
  `;
}

function startFeaturedRotation() {
  stopFeaturedRotation();

  featuredInterval = setInterval(() => {
    if (allBooks.length > 1) {
      featuredIndex = (featuredIndex + 1) % allBooks.length;
      renderFeaturedBook();
    }
  }, 4000);
}

function stopFeaturedRotation() {
  if (featuredInterval) {
    clearInterval(featuredInterval);
    featuredInterval = null;
  }
}

function showNextFeatured() {
  if (!allBooks.length) return;
  featuredIndex = (featuredIndex + 1) % allBooks.length;
  renderFeaturedBook();
  restartFeaturedRotation();
}

function showPreviousFeatured() {
  if (!allBooks.length) return;
  featuredIndex = (featuredIndex - 1 + allBooks.length) % allBooks.length;
  renderFeaturedBook();
  restartFeaturedRotation();
}

function restartFeaturedRotation() {
  startFeaturedRotation();
}

function openFeaturedBook(bookId) {
  scrollToCollection();

  setTimeout(() => {
    const element = document.getElementById(`book-card-${bookId}`);
    if (!element) return;

    element.scrollIntoView({ behavior: "smooth", block: "center" });
    element.classList.add("highlighted");

    setTimeout(() => {
      element.classList.remove("highlighted");
    }, 2000);
  }, 250);
}

function updateStats(books) {
  const total = books.length;
  const avg =
    total > 0
      ? books.reduce((sum, book) => sum + normalizeRating(book.rating), 0) / total
      : 0;

  const totalBooks = document.getElementById("totalBooks");
  const avgRating = document.getElementById("avgRating");

  if (totalBooks) totalBooks.textContent = total;
  if (avgRating) avgRating.textContent = avg.toFixed(1);
}

function normalizeRating(rating) {
  const value = Number(rating);
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(5, value));
}

function getStarRating(rating) {
  const fullStars = Math.floor(normalizeRating(rating));
  const emptyStars = 5 - fullStars;
  return "★".repeat(fullStars) + "☆".repeat(emptyStars);
}

function showForm() {
  const formSection = document.getElementById("bookForm");
  const formTitle = document.getElementById("formTitle");

  editingBookId = null;

  if (formTitle) {
    formTitle.textContent = "Add New Book";
  }

  const form = document.getElementById("addBookForm");
  if (form) form.reset();

  if (formSection) {
    formSection.classList.add("show");
    formSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function hideForm() {
  const form = document.getElementById("addBookForm");
  if (form) form.reset();

  editingBookId = null;

  const formSection = document.getElementById("bookForm");
  if (formSection) {
    formSection.classList.remove("show");
  }
}

async function handleFormSubmit(e) {
  e.preventDefault();

  const rawYear = document.getElementById("year_published")?.value.trim();

  const bookData = {
    title: document.getElementById("title")?.value.trim(),
    author: document.getElementById("author")?.value.trim(),
    rating: parseInt(document.getElementById("rating")?.value, 10),
    genre: document.getElementById("genre")?.value.trim(),
    year_published: rawYear !== "" ? parseInt(rawYear, 10) : null,
    description: document.getElementById("description")?.value.trim()
  };

  if (!bookData.title || !bookData.author) {
    alert("Please fill in the required fields: title and author.");
    return;
  }

  if (rawYear !== "" && (Number.isNaN(bookData.year_published) || bookData.year_published < 0)) {
    alert("Year published must be 0 or greater.");
    return;
  }

  if (Number.isNaN(bookData.rating) || bookData.rating < 1 || bookData.rating > 5) {
    alert("Rating must be between 1 and 5.");
    return;
  }

  try {
    if (editingBookId) {
      await updateBook(editingBookId, bookData);
      alert("Book updated successfully.");
    } else {
      await createBook(bookData);
      alert("Book added successfully.");
    }

    hideForm();
    await loadBooks();
  } catch (error) {
    console.error("Form submission error:", error);

    if (error.message) {
      alert(error.message);
    } else {
      alert("Something went wrong. Please try again.");
    }
  }
}

async function createBook(bookData) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(bookData)
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error || "Failed to create book");
  }

  return data;
}

async function updateBook(id, bookData) {
  const existingBook = allBooks.find((book) => book.id === id) || {};
  const payload = { ...existingBook, ...bookData };

  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error || "Failed to update book");
  }

  return data;
}

async function editBook(id) {
  const book = allBooks.find((b) => b.id === id);
  if (!book) return;

  editingBookId = id;

  const formTitle = document.getElementById("formTitle");
  if (formTitle) {
    formTitle.textContent = "Edit Book";
  }

  document.getElementById("title").value = book.title || "";
  document.getElementById("author").value = book.author || "";
  document.getElementById("rating").value = String(book.rating ?? 3);
  document.getElementById("genre").value = book.genre || "";
  document.getElementById("year_published").value = book.year_published ?? "";
  document.getElementById("description").value = book.description || "";

  const formSection = document.getElementById("bookForm");
  if (formSection) {
    formSection.classList.add("show");
    formSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

async function deleteBook(id) {
  const confirmed = confirm("Are you sure you want to delete this book?");
  if (!confirmed) return;

  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "DELETE"
    });

    if (!response.ok) {
      throw new Error("Failed to delete book");
    }

    allBooks = allBooks.filter((book) => book.id !== id);
    searchBooks();
    updateStats(allBooks);

    if (featuredIndex >= allBooks.length) {
      featuredIndex = 0;
    }
    renderFeaturedBook();

    alert("Book deleted successfully.");
  } catch (error) {
    console.error("Delete error:", error);
    alert("Error deleting book.");
  }
}

function renderBooksLoading() {
  const container = document.getElementById("booksContainer");
  if (container) {
    container.innerHTML = `<div class="loading-state">Loading books...</div>`;
  }
}

function renderFeaturedLoading() {
  const container = document.getElementById("featuredContainer");
  if (container) {
    container.innerHTML = `<div class="loading-state">Loading featured book...</div>`;
  }
}

function renderBooksError(message) {
  const container = document.getElementById("booksContainer");
  if (container) {
    container.innerHTML = `<div class="empty-state">${escapeHtml(message)}</div>`;
  }
}

function renderFeaturedError(message) {
  const container = document.getElementById("featuredContainer");
  if (container) {
    container.innerHTML = `<div class="empty-state">${escapeHtml(message)}</div>`;
  }
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

window.showForm = showForm;
window.hideForm = hideForm;
window.editBook = editBook;
window.deleteBook = deleteBook;
window.showNextFeatured = showNextFeatured;
window.showPreviousFeatured = showPreviousFeatured;
window.openFeaturedBook = openFeaturedBook;
window.scrollToCollection = scrollToCollection;
window.focusSearch = focusSearch;
window.searchBooks = searchBooks;
window.goHome = goHome;