const { body } = require("express-validator");

const journalValidation = [
  body("content")
    .notEmpty()
    .withMessage("Content wajib diisi")
    .isLength({ min: 10 })
    .withMessage("Content minimal 10 karakter"),
];

module.exports = journalValidation;
