const express = require('express');

const controller = require('../controllers/books.controller');
const { validateBook } = require('../models/books.model');
const validate = require('../middleware/validate');
const methodNotAllowed = require('../middleware/methodNotAllowed');

const router = express.Router();

router.route('/')
  .get(controller.listBooks)
  .post(validate(validateBook), controller.createBook)
  .all(methodNotAllowed('GET', 'POST'));

router.route('/:id')
  .get(controller.getBook)
  .put(validate(validateBook), controller.replaceBook)
  .patch(validate(validateBook, { partial: true }), controller.updateBook)
  .delete(controller.deleteBook)
  .all(methodNotAllowed('GET', 'PUT', 'PATCH', 'DELETE'));

module.exports = router;
