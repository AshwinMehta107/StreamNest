const User = require("../Models/user");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const createToken = (userId) => {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not set in Server/.env");
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "2d" });
};

const setTokenCookie = (res, token) => {
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 2 * 24 * 60 * 60 * 1000,
  });
};

module.exports.register = async (req, res , next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res
        .status(400)
        .json({ message: "Name, email, and password are required" });

    const normalizedEmail = email.toLowerCase().trim();
    if (await User.findOne({ email: normalizedEmail }))
      return res.status(409).json({ message: "User already exists" });

    const user = await User.create({
      name,
      email: normalizedEmail,
      password: await bcrypt.hash(password, 12),
    });
    setTokenCookie(res, createToken(user._id));
    return res
      .status(201)
      .json({
        message: "User registered successfully",
        user: { id: user._id, name: user.name, email: user.email },
      });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "User already exists",
      });
    }

    return next(error);
  }
};

module.exports.login = async (req, res , next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res
        .status(400)
        .json({ message: "Email and password are required" });

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ message: "Invalid email or password" });

    setTokenCookie(res, createToken(user._id));
    return res
      .status(200)
      .json({
        message: "Logged in successfully",
        user: { id: user._id, name: user.name, email: user.email },
      });
  } catch (error) {
    return next(error);
  }
};

module.exports.logout = (req, res) => {
  res.clearCookie("token", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" });
  return res.status(200).json({ message: "Logged out successfully" });
};

module.exports.me = (req, res) => {
  const { _id, name, email } = req.user;
  return res.status(200).json({ user: { id: _id, name, email } });
};
