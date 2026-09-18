const mongoose = require("mongoose");

const connectDB = async () => {
  const mongoUrl = process.env.MONGODB_URL;
  if (!mongoUrl) throw new Error("MONGODB_URL is not set in Server/.env");
  await mongoose.connect(mongoUrl);
  console.log("Connected to MongoDB");
};

module.exports = connectDB;
