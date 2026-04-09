import { RequestLogger } from 'testcafe';

const API_URL = 'http://localhost:3000/api/books';

const logger = RequestLogger(API_URL, {
    logRequestBody: true,
    logResponseBody: true,
    stringifyRequestBody: true,
    stringifyResponseBody: true
});

fixture`Book API Tests`
    .page`about:blank`
    .requestHooks(logger);

test('GET all books returns status 200 and at least 20 books', async t => {
    const response = await t.request({
        url: API_URL,
        method: 'GET',
        timeout: 10000
    });

    await t.expect(response.status).eql(200);
    await t.expect(Array.isArray(response.body)).ok();
    await t.expect(response.body.length).gte(20);
});

test('GET single book by ID returns a book object', async t => {
    const response = await t.request({
        url: `${API_URL}/1`,
        method: 'GET',
        timeout: 10000
    });

    await t.expect(response.status).eql(200);
    await t.expect(response.body.id).eql(1);
    await t.expect(typeof response.body.title).eql('string');
});

test('POST creates a new book', async t => {
    const newBook = {
        title: 'Test Book',
        author: 'Test Author',
        rating: 4,
        genre: 'Test',
        year_published: 2024,
        description: 'This is a test book'
    };

    const response = await t.request({
        url: API_URL,
        method: 'POST',
        headers: {
            'content-type': 'application/json'
        },
        body: newBook,
        timeout: 10000
    });

    await t.expect(response.status).eql(201);
    await t.expect(response.body.message).eql('Book added successfully!');
    await t.expect(response.body.book).ok();
    await t.expect(response.body.book.title).eql('Test Book');
    await t.expect(response.body.book.author).eql('Test Author');
});

test('PUT updates an existing book', async t => {
    const createResponse = await t.request({
        url: API_URL,
        method: 'POST',
        headers: {
            'content-type': 'application/json'
        },
        body: {
            title: 'Original Title',
            author: 'Original Author',
            rating: 3,
            genre: 'Test',
            year_published: 2023,
            description: 'Original description'
        },
        timeout: 10000
    });

    const bookId = createResponse.body.book.id;

    const updateResponse = await t.request({
        url: `${API_URL}/${bookId}`,
        method: 'PUT',
        headers: {
            'content-type': 'application/json'
        },
        body: {
            title: 'Updated Title',
            rating: 5,
            description: 'Updated description'
        },
        timeout: 10000
    });

    await t.expect(updateResponse.status).eql(200);
    await t.expect(updateResponse.body.message).eql('Book updated successfully!');

    const getUpdated = await t.request({
        url: `${API_URL}/${bookId}`,
        method: 'GET',
        timeout: 10000
    });

    await t.expect(getUpdated.status).eql(200);
    await t.expect(getUpdated.body.title).eql('Updated Title');
    await t.expect(getUpdated.body.rating).eql(5);
    await t.expect(getUpdated.body.description).eql('Updated description');
});

test('DELETE removes a book', async t => {
    const createResponse = await t.request({
        url: API_URL,
        method: 'POST',
        headers: {
            'content-type': 'application/json'
        },
        body: {
            title: 'Book to Delete',
            author: 'Delete Me',
            rating: 3,
            genre: 'Test',
            year_published: 2024,
            description: 'Temporary delete test book'
        },
        timeout: 10000
    });

    const bookId = createResponse.body.book.id;

    const deleteResponse = await t.request({
        url: `${API_URL}/${bookId}`,
        method: 'DELETE',
        timeout: 10000
    });

    await t.expect(deleteResponse.status).eql(200);
    await t.expect(deleteResponse.body.message).eql('Book deleted successfully!');

    const getDeleted = await t.request({
        url: `${API_URL}/${bookId}`,
        method: 'GET',
        timeout: 10000
    });

    await t.expect(getDeleted.status).eql(404);
});