const Movie = require("../Models/movie");

// Fetch movies with search and filters
const getAllMovies = async (req, res) => {
  try {
    const { search, genre, year, rating } = req.query;

    const filter = {};

    // Search by movie title
    if (search) {
      const safeSearch = String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.title = {
        $regex: safeSearch,
        $options: "i",
      };
    }

    // Filter by genre
    if (genre) {
      filter.genres = String(genre);
    }

    // Filter by release year
    if (year) {
      const releaseYear = Number(year);

      if (!Number.isInteger(releaseYear)) {
        return res.status(400).json({
          message: "Invalid release year",
        });
      }

      filter.year = releaseYear;
    }

    // Filter by minimum IMDb rating
    if (rating) {
      const minRating = Number(rating);

      if (!Number.isFinite(minRating) || minRating < 0 || minRating > 10) {
        return res.status(400).json({
          message: "Invalid IMDb rating",
        });
      }

      filter["imdb.rating"] = {
        $gte: minRating,
      };
    }

    const movies = await Movie.find(filter).limit(50).lean();

    return res.status(200).json({
      success: true,
      count: movies.length,
      movies,
    });
  } catch (error) {
    console.error("Movies Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch movies",
    });
  }
};

module.exports = { getAllMovies };
