// backend/controllers/authController.js
// Handles register and login logic.

const bcrypt  = require("bcryptjs");
const jwt     = require("jsonwebtoken");
const UserModel = require("../models/userModel");

// Helper: generate signed JWT
const signToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

// ── POST /api/auth/register ───────────────────────────────────────────────────
const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if email already exists
    const existing = await UserModel.findByEmail(email);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    // Hash password (salt rounds = 10)
    const hashedPassword = await bcrypt.hash(password, 10);

    // Only allow "student" or "faculty" roles
    const allowedRole = role === "faculty" ? "faculty" : "student";

    const user = await UserModel.create({
      name,
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: allowedRole,
    });

    const token = signToken(user.id);

    res.status(201).json({
      success: true,
      message: "Account created successfully.",
      token,
      user: {
        id:    user.id,
        name:  user.name,
        email: user.email,
        role:  user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/auth/login ──────────────────────────────────────────────────────
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user (include password for comparison)
    const user = await UserModel.findByEmail(email.toLowerCase().trim());

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Compare password against stored hash
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = signToken(user.id);

    res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id:    user.id,
        name:  user.name,
        email: user.email,
        role:  user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/auth/me ──────────────────────────────────────────────────────────
// Returns the currently logged-in user (token must be valid)
const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user, // set by protect middleware
  });
};

module.exports = { register, login, getMe };
