import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  timeout:15000
});

// Get movies with search and filters
export const getMovies = async (filters = {}) => {
  const response = await API.get("/movies", {
    params: filters,
  });

  return response.data;
};

// Get watchlist
export const getWatchlist = async () => {
  const response = await API.get("/watchlist");
  return response.data;
};

// Add movie to watchlist
export const addMovieToWatchlist = async (movieId) => {
  const response = await API.post("/watchlist", {
    movieId,
  });

  return response.data;
};

// Remove movie from watchlist
export const removeMovieFromWatchlist = async (movieId) => {
  const response = await API.delete(`/watchlist/${movieId}`);
  return response.data;
};

export const getApiErrorMessage = (error) => {
  if (error?.code === "ECONNABORTED") {
    return "Request timed out. Please try again.";
  }

  if (!error?.response) {
    return "Unable to connect to server. Please try again.";
  }

  const message = error.response.data?.message;

  return typeof message === "string"
    ? message
    : "Something went wrong. Please try again.";
};

export default API;
