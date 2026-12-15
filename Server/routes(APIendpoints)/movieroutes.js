const express = require("express");
const { getAllMovies } = require("../Controllers/moviecontroller");

const router = express.Router();

router.get("/", getAllMovies);

module.exports = router;
