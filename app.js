const express = require("express");
require("./db");
const Book = require("./models/Book");

const app = express();
app.use(express.json());

/* ---------------- CREATE ---------------- */
// Insert minimum 7 books
app.post("/books", async (req, res) => {
  try {
    const books = await Book.insertMany(req.body);
    res.status(201).json(books);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/* ---------------- READ ---------------- */
// All books
app.get("/books", async (req, res) => {
  const books = await Book.find();
  res.json(books);
});

// Books by category
app.get("/books/category/:category", async (req, res) => {
  const books = await Book.find({ category: req.params.category });
  res.json(books);
});

// Books after year 2015
app.get("/books/year", async (req, res) => {
  const books = await Book.find({ publishedYear: { $gt: 2015 } });
  res.json(books);
});

/* ---------------- UPDATE ---------------- */
// Increase / Decrease copies
app.put("/books/copies/:id", async (req, res) => {
  const { change } = req.body;

  const book = await Book.findById(req.params.id);
  if (!book) {
    return res.status(404).json({ error: "Book not found" });
  }

  if (book.availableCopies + change < 0) {
    return res.status(400).json({ error: "Negative stock not allowed" });
  }

  book.availableCopies += change;
  await book.save();

  res.json(book);
});

// Change category
app.put("/books/category-change/:id", async (req, res) => {
  const book = await Book.findByIdAndUpdate(
    req.params.id,
    { category: req.body.category },
    { new: true }
  );

  if (!book) {
    return res.status(404).json({ error: "Book not found" });
  }

  res.json(book);
});

/* ---------------- DELETE ---------------- */
// Remove book if copies = 0
app.delete("/books/:id", async (req, res) => {
  const book = await Book.findById(req.params.id);

  if (!book) {
    return res.status(404).json({ error: "Book not found" });
  }

  if (book.availableCopies !== 0) {
    return res.status(400).json({ error: "Cannot delete, copies available" });
  }

  await book.deleteOne();
  res.json({ message: "Book deleted successfully" });
});

/* ---------------- SERVER ---------------- */
app.listen(3000, () => {
  console.log("Server running on port 3000");
});
