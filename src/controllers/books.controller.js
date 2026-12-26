const books = require('../models/books.model');
const HttpError = require('../utils/httpError');

function assertFound(result) {
  if (!result) throw new HttpError(404, 'Book not found');
}

async function listBooks(req, res) {
  // A repeated parameter (?author=a&author=b) arrives as an array: use the first value.
  const [author] = [req.query.author].flat();
  const data = await books.findAll({ author });
  res.json({ count: data.length, data });
}

async function getBook(req, res) {
  const book = await books.findById(req.params.id);
  assertFound(book);
  res.json({ data: book });
}

async function createBook(req, res) {
  const book = await books.create(req.body);
  res.status(201).set('Location', `${req.baseUrl}/${book.id}`).json({ data: book });
}

async function replaceBook(req, res) {
  const book = await books.replace(req.params.id, req.body);
  assertFound(book);
  res.json({ data: book });
}

async function updateBook(req, res) {
  const book = await books.update(req.params.id, req.body);
  assertFound(book);
  res.json({ data: book });
}

async function deleteBook(req, res) {
  const deleted = await books.remove(req.params.id);
  assertFound(deleted);
  res.status(204).end();
}

module.exports = { listBooks, getBook, createBook, replaceBook, updateBook, deleteBook };
