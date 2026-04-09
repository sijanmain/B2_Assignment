import { Selector } from 'testcafe';

fixture('Book Library Manager Client')
  .page('http://127.0.0.1:5500/CLIENT/index.html'); 

test('Page loads and shows main dashboard elements', async t => {
  const brand = Selector('.brand');
  const homeBtn = Selector('.nav-link').withText('Home');
  const searchBtn = Selector('.nav-link').withText('Search');
  const addBookBtn = Selector('.primary-btn').withText('Add Book');
  const heroHeading = Selector('.hero-left h1');
  const searchInput = Selector('#searchInput');
  const featuredTitle = Selector('.featured-section h2').withText('Featured Book');
  const collectionTitle = Selector('.collection-section h2').withText('My Collection');

  await t
    .expect(brand.exists).ok()
    .expect(brand.innerText).eql('Book Library Manager')
    .expect(homeBtn.exists).ok()
    .expect(searchBtn.exists).ok()
    .expect(addBookBtn.exists).ok()
    .expect(heroHeading.exists).ok()
    .expect(searchInput.exists).ok()
    .expect(featuredTitle.exists).ok()
    .expect(collectionTitle.exists).ok();
});

test('Books load and display in collection', async t => {
  const bookCards = Selector('.book-card');

  await t
    .expect(bookCards.count).gt(0, { timeout: 15000 });
});

test('Each book card shows key book information', async t => {
  const firstCard = Selector('.book-card').nth(0);
  const title = firstCard.find('.book-title');
  const author = firstCard.find('.book-author');
  const genre = firstCard.find('.book-genre');
  const year = firstCard.find('.book-year');
  const editBtn = firstCard.find('.edit-btn');
  const deleteBtn = firstCard.find('.delete-btn');

  await t
    .expect(firstCard.exists).ok({ timeout: 15000 })
    .expect(title.exists).ok()
    .expect(title.innerText).notEql('')
    .expect(author.exists).ok()
    .expect(author.innerText).contains('by')
    .expect(genre.exists).ok()
    .expect(year.exists).ok()
    .expect(editBtn.exists).ok()
    .expect(deleteBtn.exists).ok();
});

test('Featured book section loads a featured card', async t => {
  const featuredCard = Selector('.featured-card');
  const featuredBookTitle = Selector('.featured-title');

  await t
    .expect(featuredCard.exists).ok({ timeout: 15000 })
    .expect(featuredBookTitle.exists).ok()
    .expect(featuredBookTitle.innerText).notEql('');
});

test('Add Book button opens the form', async t => {
  const addBookBtn = Selector('.primary-btn').withText('Add Book');
  const formSection = Selector('#bookForm');
  const formTitle = Selector('#formTitle');

  await t
    .click(addBookBtn)
    .expect(formSection.hasClass('show')).ok()
    .expect(formTitle.innerText).eql('Add New Book');
});

test('Form fields are visible when opened', async t => {
  await t.click('.primary-btn');

  const titleInput = Selector('#title');
  const authorInput = Selector('#author');
  const ratingSelect = Selector('#rating');
  const genreInput = Selector('#genre');
  const yearInput = Selector('#year_published');
  const descriptionInput = Selector('#description');

  await t
    .expect(titleInput.exists).ok()
    .expect(authorInput.exists).ok()
    .expect(ratingSelect.exists).ok()
    .expect(genreInput.exists).ok()
    .expect(yearInput.exists).ok()
    .expect(descriptionInput.exists).ok();
});

test('Cancel button hides the form', async t => {
  const addBookBtn = Selector('.primary-btn').withText('Add Book');
  const cancelBtn = Selector('.secondary-btn').withText('Cancel');
  const formSection = Selector('#bookForm');

  await t
    .click(addBookBtn)
    .expect(formSection.hasClass('show')).ok()
    .click(cancelBtn)
    .expect(formSection.hasClass('show')).notOk();
});

test('Search input filters books', async t => {
  const searchInput = Selector('#searchInput');
  const firstBookTitle = Selector('.book-card .book-title').nth(0);

  await t.expect(firstBookTitle.exists).ok({ timeout: 15000 });

  const titleText = await firstBookTitle.innerText;
  const searchTerm = titleText.substring(0, Math.min(4, titleText.length));

  await t
    .selectText(searchInput).pressKey('delete')
    .typeText(searchInput, searchTerm, { replace: true });

  const visibleTitles = Selector('.book-card .book-title');

  await t.expect(visibleTitles.count).gt(0);
});

test('Search shows no books found for unmatched text', async t => {
  const searchInput = Selector('#searchInput');
  const emptyState = Selector('.empty-state');

  await t
    .selectText(searchInput).pressKey('delete')
    .typeText(searchInput, 'zzzzunlikelybookname12345', { replace: true })
    .expect(emptyState.exists).ok({ timeout: 10000 })
    .expect(emptyState.innerText).contains('No books found.');
});

test('Edit button opens form in edit mode', async t => {
  const firstEditBtn = Selector('.edit-btn').nth(0);
  const formSection = Selector('#bookForm');
  const formTitle = Selector('#formTitle');
  const titleInput = Selector('#title');
  const authorInput = Selector('#author');

  await t
    .expect(firstEditBtn.exists).ok({ timeout: 15000 })
    .click(firstEditBtn)
    .expect(formSection.hasClass('show')).ok()
    .expect(formTitle.innerText).eql('Edit Book')
    .expect(titleInput.value).notEql('')
    .expect(authorInput.value).notEql('');
});

test('Search button focuses search input', async t => {
  const searchBtn = Selector('.nav-link').withText('Search');
  const searchInput = Selector('#searchInput');

  await t
    .click(searchBtn)
    .expect(searchInput.focused).ok();
});

test('Home button scrolls to collection section', async t => {
  const homeBtn = Selector('.nav-link').withText('Home');
  const collectionTitle = Selector('.collection-section h2').withText('My Collection');

  await t
    .click(homeBtn)
    .expect(collectionTitle.exists).ok();
});