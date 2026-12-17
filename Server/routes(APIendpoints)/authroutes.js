const express = require("express");const { loginLimiter } = require("../middleware/rateLimiter");


const {
  register,
  login,
  logout,
  me,
} = require("../Controllers/authcontroller");

const authMiddleware = require("../middleware/auth.middle");

const {
  validateRegister,
  validateLogin,
} = require("../middleware/validateAuth");

const router = express.Router();

router.post("/register", validateRegister, register);
router.post("/login", loginLimiter, validateLogin, login);
router.post("/logout", logout);
router.get("/me", authMiddleware, me);

module.exports = router;
