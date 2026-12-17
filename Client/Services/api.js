import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

// Fetch movies with search and filters
export const getMovies = async (filters = {}) => {
  const response = await API.get("/movies", {
    params: filters,
  });

  return response.data;
};

export default API;
