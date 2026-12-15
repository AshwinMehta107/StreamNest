const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema(
  {
    title: String,
    plot: String,
    fullplot: String,
    poster: String,
    genres: [String],
    year: Number,
    runtime: Number,
    rated: String,
    cast: [String],
    directors: [String],
    languages: [String],
    imdb: {
      rating: Number,
      votes: Number,
    },
  },
  {
    collection: "movies",
  },
);

const movieDB = mongoose.connection.useDb("sample_mflix", { useCache: true });

const Movie = movieDB.model("Movie", movieSchema);

module.exports = Movie;
