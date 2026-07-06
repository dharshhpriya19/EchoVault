const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createJournal,
  getJournals
} = require("../controllers/journalController");

router.post("/", protect, createJournal);

router.get("/", protect, getJournals);

module.exports = router;