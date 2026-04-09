const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./books.db');

console.log('📚 Creating Book Library Database...');

db.serialize(() => {
  // Drop table if exists (fresh start)
  db.run("DROP TABLE IF EXISTS books");

  // Create books table
  db.run(`CREATE TABLE books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    rating INTEGER CHECK(rating >= 1 AND rating <= 5),
    genre TEXT,
    year_published INTEGER,
    description TEXT
  )`, (err) => {
    if (err) {
      console.error('❌ Error creating table:', err.message);
    } else {
      console.log('✅ Books table created');
    }
  });

  // Insert 25 books
  const insertStmt = db.prepare(`
    INSERT INTO books (title, author, rating, genre, year_published, description) 
    VALUES (?, ?, ?, ?, ?, ?)
  `);

const books = [
  ["Gilead", "Marilynne Robinson", 4, "Fiction", 2004, "A preacher in 1950s Iowa reflects on his life and legacy for his young son."],
  ["Spider's Web", "Charles Osborne", 4, "Mystery", 2000, "A woman discovers a dead body in her home and must hide the crime before her husband returns."],
  ["The One Tree", "Stephen R. Donaldson", 4, "Fantasy", 1982, "The second trilogy continues the journey of Thomas Covenant in a mystical world."],
  ["Rage of Angels", "Sidney Sheldon", 4, "Fiction", 1993, "A brilliant lawyer faces love, betrayal, and danger in a powerful legal drama."],
  ["The Four Loves", "C.S. Lewis", 4, "Philosophy", 2002, "Explores different types of love including affection, friendship, and divine love."],
  ["The Problem of Pain", "C.S. Lewis", 4, "Philosophy", 2002, "Examines why suffering exists if God is good and all-powerful."],
  ["An Autobiography", "Agatha Christie", 4, "Memoir", 1977, "The life story of the world's most famous mystery writer."],
  ["Empires of the Monsoon", "Richard Hall", 4, "History", 1998, "History of trade and cultural exchange in the Indian Ocean world."],
  ["The Gap Into Madness", "Stephen R. Donaldson", 4, "Science Fiction", 1994, "A high-stakes space conflict involving alien threats and human survival."],
  ["Master of the Game", "Sidney Sheldon", 4, "Drama", 1982, "A powerful businesswoman reflects on her life filled with ambition and secrets."],
  ["If Tomorrow Comes", "Sidney Sheldon", 4, "Thriller", 1994, "A woman seeks revenge after being betrayed by powerful enemies."],
  ["Assassin's Apprentice", "Robin Hobb", 4, "Fantasy", 1996, "A royal bastard is trained as an assassin in a dangerous kingdom."],
  ["Warhost of Vastmark", "Janny Wurts", 4, "Fantasy", 1995, "Two rival forces prepare for war in a world of magic and political intrigue."],
  ["The Once and Future King", "T.H. White", 4, "Fantasy", 1996, "A retelling of King Arthur’s legendary rise and fall."],
  ["Murder in LaMut", "Raymond E. Feist", 4, "Fantasy", 2003, "A knight and a squire investigate a murder in a war-torn land."],
  ["Jimmy the Hand", "Raymond E. Feist", 4, "Fantasy", 2003, "A street thief rises through dangerous adventures in a fantasy world."],
  ["Well of Darkness", "Margaret Weis", 4, "Fantasy", 2001, "A tale of friendship, power, and corruption in a magical kingdom."],
  ["Witness for the Prosecution", "Agatha Christie", 4, "Drama", 1995, "A courtroom drama involving betrayal and shocking twists."],
  ["The Little House", "Philippa Gregory", 4, "Thriller", 1998, "A woman struggles with paranoia and psychological tension in a countryside home."],
  ["Mystical Paths", "Susan Howatch", 4, "Fiction", 1996, "A man struggles with faith, relationships, and personal conflicts."],
  ["Glittering Images", "Susan Howatch", 4, "Fiction", 1996, "A priest uncovers corruption within the church hierarchy."],
  ["Glamorous Powers", "Susan Howatch", 4, "Fiction", 1996, "Explores religion, power, and identity in a dramatic narrative."],
  ["The Mad Ship", "Robin Hobb", 4, "Fantasy", 2000, "A magical ship becomes central to a dangerous pirate conflict."],
  ["Post Captain", "Patrick O'Brian", 4, "Adventure", 1996, "A naval officer faces financial ruin and dangerous missions."],
  ["The Reverse of the Medal", "Patrick O'Brian", 4, "Adventure", 1997, "A naval hero gets entangled in financial scandal and espionage."]
];

  books.forEach(book => {
    insertStmt.run(book);
  });

  insertStmt.finalize();

  // Verify
  db.get("SELECT COUNT(*) as count FROM books", (err, row) => {
    if (!err) {
      console.log(`✅ Added ${row.count} books to database!`);
    }
  });
});

setTimeout(() => {
  db.close(() => console.log('📚 Database ready!'));
}, 1000);