const express = require("express");
const authMiddleware = require("../middlewares/authMiddleware");

const {
  getLatestBurnoutAnalysis,
} = require("../controllers/burnoutController");

const router = express.Router();

router.get("/latest", authMiddleware, getLatestBurnoutAnalysis);

module.exports = router;
