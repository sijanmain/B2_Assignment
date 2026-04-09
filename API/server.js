const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection
const db = new sqlite3.Database('./books.db', (err) => {
  if (err) {
    console.error('Database connection error:', err.message);
  } else {
    console.log('Connected to books.db');
  }
});

app.get('/', (req, res) => {
  res.json({
    message: 'Book Library API is live and running',
    endpoints: {
      getAll: 'GET /api/books',
      getOne: 'GET /api/books/:id',
      create: 'POST /api/books',
      update: 'PUT /api/books/:id',
      delete: 'DELETE /api/books/:id'
    }
  });
});

/**
 * @api {get} /api/books Get all books
 * @apiName GetAllBooks
 * @apiGroup Books
 *
 * @apiSuccess {Object[]} books List of all books
 * @apiSuccess {Number} books.id Book ID
 * @apiSuccess {String} books.title Book title
 * @apiSuccess {String} books.author Book author
 * @apiSuccess {Number} books.rating Rating
 * @apiSuccess {String} books.genre Genre
 * @apiSuccess {Number} books.year_published Year published
 * @apiSuccess {String} books.description Description
 *
 * @apiSuccessExample {json} Success-Response:
 * HTTP/1.1 200 OK
 * [
 *   {
 *     "id": 1,
 *     "title": "The Hobbit",
 *     "author": "J.R.R. Tolkien",
 *     "rating": 5,
 *     "genre": "Fantasy",
 *     "year_published": 1937,
 *     "description": "A fantasy novel"
 *   }
 * ]
 */
app.get('/api/books', (req, res) => {
  db.all('SELECT * FROM books ORDER BY id', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(200).json(rows);
  });
});

/**
 * @api {get} /api/books/:id Get single book
 * @apiName GetBook
 * @apiGroup Books
 *
 * @apiParam {Number} id Book unique ID
 *
 * @apiSuccess {Number} id Book ID
 * @apiSuccess {String} title Book title
 * @apiSuccess {String} author Book author
 * @apiSuccess {Number} rating Rating
 * @apiSuccess {String} genre Genre
 * @apiSuccess {Number} year_published Year published
 * @apiSuccess {String} description Description
 *
 * @apiError {String} error Book not found
 */
app.get('/api/books/:id', (req, res) => {
  const id = req.params.id;

  db.get('SELECT * FROM books WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Book not found' });
    }
    res.status(200).json(row);
  });
});

/**
 * @api {post} /api/books Create new book
 * @apiName CreateBook
 * @apiGroup Books
 *
 * @apiBody {String} title Book title
 * @apiBody {String} author Book author
 * @apiBody {Number} [rating=3] Rating 1-5
 * @apiBody {String} [genre] Book genre
 * @apiBody {Number} [year_published] Publication year
 * @apiBody {String} [description] Book description
 *
 * @apiSuccess {String} message Success message
 * @apiSuccess {Object} book Created book
 *
 * @apiError {String} error Title and author are required
 */
app.post('/api/books', (req, res) => {
  const { title, author, rating, genre, year_published, description } = req.body || {};

  if (!title || !author) {
    return res.status(400).json({ error: 'Title and author are required' });
  }

  if (year_published !== null && year_published !== undefined && year_published !== '') {
    const parsedYear = Number(year_published);

    if (Number.isNaN(parsedYear) || parsedYear < 0 || parsedYear > 2026) {
      return res.status(400).json({ error: 'Year published must be between 0 and 2026' });
    }
  }

  db.run(
    `INSERT INTO books (title, author, rating, genre, year_published, description)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [title, author, rating ?? 3, genre ?? '', year_published ?? null, description ?? ''],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.status(201).json({
        message: 'Book added successfully!',
        book: {
          id: this.lastID,
          title,
          author,
          rating: rating ?? 3,
          genre: genre ?? '',
          year_published: year_published ?? null,
          description: description ?? ''
        }
      });
    }
  );
});

/**
 * @api {put} /api/books/:id Update book
 * @apiName UpdateBook
 * @apiGroup Books
 *
 * @apiParam {Number} id Book ID
 *
 * @apiBody {String} [title] Book title
 * @apiBody {String} [author] Book author
 * @apiBody {Number} [rating] Rating 1-5
 * @apiBody {String} [genre] Book genre
 * @apiBody {Number} [year_published] Publication year
 * @apiBody {String} [description] Book description
 *
 * @apiSuccess {String} message Success message
 * @apiSuccess {Number} changes Number of updated rows
 *
 * @apiError {String} error Request body is missing
 * @apiError {String} error No fields provided to update
 * @apiError {String} error Book not found
 */
app.put('/api/books/:id', (req, res) => {
  const id = req.params.id;
  const body = req.body || {};
  const { title, author, rating, genre, year_published, description } = body;

  if (!req.body || Object.keys(body).length === 0) {
    return res.status(400).json({ error: 'Request body is missing' });
  }

  const fieldsProvided = [title, author, rating, genre, year_published, description].some(
    (value) => value !== undefined
  );

  if (!fieldsProvided) {
    return res.status(400).json({ error: 'No fields provided to update' });
  }

  if (year_published !== null && year_published !== undefined && year_published !== '') {
    const parsedYear = Number(year_published);

    if (Number.isNaN(parsedYear) || parsedYear < 0 || parsedYear > 2026) {
      return res.status(400).json({ error: 'Year published must be between 0 and 2026' });
    }
  }

  db.run(
    `UPDATE books SET
      title = COALESCE(?, title),
      author = COALESCE(?, author),
      rating = COALESCE(?, rating),
      genre = COALESCE(?, genre),
      year_published = COALESCE(?, year_published),
      description = COALESCE(?, description)
     WHERE id = ?`,
    [title, author, rating, genre, year_published, description, id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: 'Book not found' });
      }

      res.status(200).json({
        message: 'Book updated successfully!',
        changes: this.changes
      });
    }
  );
});

/**
 * @api {delete} /api/books/:id Delete book
 * @apiName DeleteBook
 * @apiGroup Books
 *
 * @apiParam {Number} id Book ID
 *
 * @apiSuccess {String} message Success message
 * @apiSuccess {Number} deleted Number of deleted rows
 *
 * @apiError {String} error Book not found
 */
app.delete('/api/books/:id', (req, res) => {
  const id = req.params.id;

  db.run('DELETE FROM books WHERE id = ?', [id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Book not found' });
    }

    res.status(200).json({
      message: 'Book deleted successfully!',
      deleted: this.changes
    });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`📚 Book Library API running on http://localhost:${PORT}`);
  console.log('📖 Endpoints:');
  console.log('   GET    /api/books        - Get all books');
  console.log('   GET    /api/books/:id    - Get single book');
  console.log('   POST   /api/books        - Add new book');
  console.log('   PUT    /api/books/:id    - Update book');
  console.log('   DELETE /api/books/:id    - Delete book');
});