const notFound = (req, res) => {
  return res.status(404).json({
    success: false,
    message: "API route not found",
  });
};

const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  // Invalid JSON
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON data",
    });
  }

  // Request body too large
  if (error.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      message: "Request payload too large",
    });
  }

  // Duplicate database record
  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Record already exists",
    });
  }

  console.error("Server Error:", error.name, error.code);

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

module.exports = { notFound, errorHandler };
