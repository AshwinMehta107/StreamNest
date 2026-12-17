const isValidEmail = (email) => {
  return (
    typeof email === "string" &&
    email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  );
};

// Registration validation
const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body || {};

  if (typeof name !== "string" || !name.trim() || name.trim().length > 80) {
    return res.status(400).json({
      message: "Please enter a valid name",
    });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({
      message: "Please enter a valid email",
    });
  }

  if (typeof password !== "string" || password.length < 8) {
    return res.status(400).json({
      message: "Password must be at least 8 characters",
    });
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({
      message: "Password is too long",
    });
  }

  next();
};

// Login validation
const validateLogin = (req, res, next) => {
  const { email, password } = req.body || {};

  if (!isValidEmail(email)) {
    return res.status(400).json({
      message: "Please enter a valid email",
    });
  }

  if (
    typeof password !== "string" ||
    !password ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    return res.status(400).json({
      message: "Please enter a valid password",
    });
  }

  next();
};

module.exports = {
  validateRegister,
  validateLogin,
};
