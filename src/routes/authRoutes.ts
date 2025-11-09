import express from "express";
import { login, register } from "../controllers/authController";

const router = express.Router();

/**
 * Auth Routes
 */

// @route   POST /api/login
// @desc    Login user
// @access  Public
router.post("/login", login);

// @route   POST /api/register
// @desc    Register new user
// @access  Public
router.post("/register", register);

export default router;
