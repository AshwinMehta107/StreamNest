const express = require("express");
const helmet = require("helmet");
const dotenv = require("dotenv");
const cors = require("cors");
const cookieParser = require("cookie-parser");

dotenv.config();

const connectDB = require("./Config/db");

const { notFound, errorHandler } = require("./middleware/error.middleware");

// API Routes
const authRoutes = require("./routes(APIendpoints)/authroutes");
const movieRoutes = require("./routes(APIendpoints)/movieroutes");
const watchlistRoutes = require("./routes(APIendpoints)/watchlistroutes");

const app = express();

const PORT = process.env.BACKEND_PORT || process.env.PORT || 3000;

// Security
app.use(
  process.env.NODE_ENV === "production"
    ? helmet()
    : helmet({
        strictTransportSecurity: false,
        contentSecurityPolicy: {
          directives: {
            "upgrade-insecure-requests": null,
          },
        },
      }),
);

// Proxy configuration for Vercel
if (process.env.VERCEL === "1") {
  app.set("trust proxy", 1);
}

// CORS Configuration
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://127.0.0.1:5173",
      process.env.FRONTEND_URL,
    ].filter(Boolean),

    credentials: true,
  }),
);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health Check
app.get("/", (req, res) => {
  res.status(200).json({
    message: "StreamNest API is running",
  });
});

// Database Connection Middleware
app.use("/api", async (req, res, next) => {
  res.set("Cache-Control", "no-store");

  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/movies", movieRoutes);
app.use("/api/watchlist", watchlistRoutes);

// Error Handling
app.use(notFound);
app.use(errorHandler);

// Local Development Server
if (require.main === module && !process.env.VERCEL) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server started on port ${PORT}`);
      });
    })
    .catch((error) => {
      console.error(error.message);
      process.exit(1);
    });
}

// Export for Vercel
module.exports = app;
