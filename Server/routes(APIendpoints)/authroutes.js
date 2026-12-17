const express = require("express");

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
router.post("/login", validateLogin, login);
router.post("/logout", logout);
router.get("/me", authMiddleware, me);

module.exports = router;
