const express = require("express");

const {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
} = require("../Controllers/watchlistcontroller");

const authMiddleware = require("../middleware/auth.middle");

const router = express.Router();

// Protect all watchlist routes
router.use(authMiddleware);

// Watchlist API endpoints
router.get("/", getWatchlist);

router.post("/", addToWatchlist);

router.delete("/:movieId", removeFromWatchlist);

module.exports = router;
