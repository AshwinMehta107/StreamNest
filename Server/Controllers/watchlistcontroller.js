const Watchlist = require("../Models/watchlist");
const Movie = require("../Models/movie");

const isValidId = (id) =>
  typeof id === "string" && /^[a-fA-F0-9]{24}$/.test(id);

// Get user's watchlist
const getWatchlist = async (req, res) => {
  try {
    const items = await Watchlist.find({
      userId: req.user._id,
    })
      .sort({ createdAt: -1 })
      .lean();

    const movies = await Movie.find({
      _id: { $in: items.map((item) => item.movieId) },
    }).lean();

    const movieMap = new Map(movies.map((movie) => [String(movie._id), movie]));

    const savedMovies = items
      .map((item) => movieMap.get(String(item.movieId)))
      .filter(Boolean);

    return res.status(200).json({
      success: true,
      count: savedMovies.length,
      movies: savedMovies,
    });
  } catch (error) {
    console.error("Watchlist Error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch watchlist",
    });
  }
};

// Add movie to watchlist
const addToWatchlist = async (req, res) => {
  try {
    const movieId = req.body?.movieId;

    if (!isValidId(movieId)) {
      return res.status(400).json({
        message: "Invalid movie ID",
      });
    }

    const movie = await Movie.exists({ _id: movieId });

    if (!movie) {
      return res.status(404).json({
        message: "Movie not found",
      });
    }

    const item = await Watchlist.create({
      userId: req.user._id,
      movieId,
    });

    return res.status(201).json({
      success: true,
      message: "Movie added to watchlist",
      item,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Movie already in watchlist",
      });
    }

    console.error("Add Watchlist Error:", error.message);

    return res.status(500).json({
      message: "Unable to add movie",
    });
  }
};

// Remove movie from watchlist
const removeFromWatchlist = async (req, res) => {
  try {
    const { movieId } = req.params;

    if (!isValidId(movieId)) {
      return res.status(400).json({
        message: "Invalid movie ID",
      });
    }

    const item = await Watchlist.findOneAndDelete({
      userId: req.user._id,
      movieId,
    });

    if (!item) {
      return res.status(404).json({
        message: "Movie not found in watchlist",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Movie removed from watchlist",
    });
  } catch (error) {
    console.error("Remove Watchlist Error:", error.message);

    return res.status(500).json({
      message: "Unable to remove movie",
    });
  }
};

module.exports = {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
};

