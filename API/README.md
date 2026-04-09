## Book Library API

## Description
This project is a RESTful API developed using Node.js, Express, and SQLite. It provides full CRUD functionality for managing a collection of books.

## Features
1. Retrieve all books
2.  Retrieve a single book by ID
3. Create a new book
4. Update an existing book
5. Delete a book

## Technologies Used
1. Node.js
2. Express.js
3. SQLite3
4. CORS
5. apidoc (API documentation)

## Installation and Setup

1. Install dependencies: npm install

2. Start the server: node server.js

3. The API will be available at: http://localhost:3000


## API Endpoints

____________________________________________________
| Method | Endpoint       | Description            |
|_______ | ______________ | ______________________ |
|        |                |                        |
| GET    | /api/books     | Retrieve all books     |
| GET    | /api/books/:id | Retrieve a single book |
| POST   | /api/books     | Create a new book      |
| PUT    | /api/books/:id | Update a book          |
| DELETE | /api/books/:id | Delete a book          |
|__________________________________________________|                                                  


## Testing
To run API tests: npx testcafe chromium:headless tests/api-test.js


## API Documentation
1. Generate documentation using: npx apidoc -i . -o apidoc
2. Then open: apidoc/index.html


## Database
* SQLite database file: books.db
* Contains sample data with at least 20 records


## Author
SIJAN GUPTA
USER ID: bi95it