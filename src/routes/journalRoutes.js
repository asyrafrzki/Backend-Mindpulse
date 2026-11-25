const express = require("express");
const authMiddleware = require("../middlewares/authMiddleware");

const {
  getAllJournals,
  getJournalById,
  createJournal,
  updateJournal,
  deleteJournal,
} = require("../controllers/journalController");

const router = express.Router();

router.get("/", authMiddleware, getAllJournals);
router.get("/:id", authMiddleware, getJournalById);
router.post("/", authMiddleware, createJournal);
router.put("/:id", authMiddleware, updateJournal);
router.delete("/:id", authMiddleware, deleteJournal);

module.exports = router;
