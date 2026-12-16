const movieRoutes = require("./routes(APIendpoints)/movieroutes");
const cors = require("cors");
const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./Config/db");
const authRoutes = require("./routes(APIendpoints)/authroutes");

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;

app.use(
  cors({
    origin: "http://localhost:5173",
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use((req, res, next) => {
  const cookieHeader = req.headers.cookie || "";
  req.cookies = Object.fromEntries(
    cookieHeader
      .split(";")
      .filter(Boolean)
      .map((cookie) => {
        const index = cookie.indexOf("=");
        return [
          cookie.slice(0, index).trim(),
          decodeURIComponent(cookie.slice(index + 1)),
        ];
      }),
  );
  next();
});

app.get("/", (req, res) =>
  res.json({ message: "Authentication API is running" }),
);
app.use("/api/auth", authRoutes);

app.use("/api/movies", movieRoutes);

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
