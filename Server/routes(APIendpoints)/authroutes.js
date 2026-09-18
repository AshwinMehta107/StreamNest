const express = require("express");
const { register, login, logout, me } = require("../Controllers/authcontroller");
const authMiddleware = require("../middleware/auth.middle");

const router = express.Router();
router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", authMiddleware, me);

module.exports = router;
