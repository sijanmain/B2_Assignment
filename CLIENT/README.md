# Book Library Manager – Client Application

## Overview
This client application provides a user interface for interacting with the Book Library Manager REST API. It allows users to view, search, add, edit, and delete books from the database.

The application is built using HTML, CSS, and JavaScript and communicates with the backend API using HTTP requests.

## Features
* Display all books in a structured layout
* Search books by title
* Add new books to the database
* Edit existing book details
* Delete books from the collection
* Form validation for user input
* Responsive and modern user interface

## Technologies Used
* HTML5
* CSS3
* JavaScript (Vanilla JS)
* TestCafe (for functional testing)

## How to Run the Client
1. Ensure the API server is running:

```
cd API
node server.js
```

2. Open the client application using Live Server or a browser:

```
Right click index.html → Open with Live Server
```

Or open directly in browser:

```
http://127.0.0.1:5500/index.html
```

## API Dependency
This client depends on the backend API running locally.

Default API base URL:

```
http://localhost:3000
```
Ensure the API server is active before using the client application.

## Running Tests
To run client-side tests using TestCafe:

```
npx testcafe chromium tests/client-test.js
```

These tests validate:
* Page loading
* Book rendering
* Form interactions
* UI functionality

## Functionality Demonstrated
The client demonstrates:

* GET requests to retrieve book data
* POST requests to add new books
* PUT requests to update existing books
* DELETE requests to remove books

## Notes
* The application is designed for local development and testing.
* All data is retrieved from and stored in the SQLite database via the API.
* The UI is optimized for desktop view.

## Author
Sijan Gupta USERID: bi95it
