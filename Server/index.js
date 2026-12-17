const helmet = require("helmet");
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { notFound, errorHandler } = require("./middleware/error.middleware");
dotenv.config();

// Database Configuration
const connectDB = require("./Config/db");


// API Routes
const authRoutes = require("./routes(APIendpoints)/authroutes");
const movieRoutes = require("./routes(APIendpoints)/movieroutes");
const watchlistRoutes = require("./routes(APIendpoints)/watchlistroutes");

// Express App
const app = express();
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
const PORT = process.env.BACKEND_PORT || process.env.PORT || 3000;

// Middleware
app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Home Route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "StreamFlix API is running",
  });
});

// Authentication API Routes
app.use("/api/auth", authRoutes);

// Movies API Routes
app.use("/api/movies", movieRoutes);

//Watchlist Routes
app.use("/api/watchlist", watchlistRoutes);
app.use(notFound);
app.use(errorHandler);

// Start Server
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server started on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error(`Database connection failed: ${error.message}`);
    process.exit(1);
  });
