const Movie = require("../Models/movie");

// Get all movies
const getAllMovies = async (req, res) => {
  try {
    const movies = await Movie.find().limit(50);

    res.status(200).json({
      success: true,
      count: movies.length,
      movies,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch movies",
    });
  }
};

module.exports = { getAllMovies };
