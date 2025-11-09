import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User";

/**
 * Auth Controller
 * จัดการการ Login และการสร้าง JWT Token
 */

/**
 * @route   POST /api/login
 * @desc    Login user and return JWT token
 * @access  Public
 */
export const login = async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide username and password",
      });
    }

    // Check if user exists
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // Generate JWT token
    const payload = {
      id: String(user._id),
      username: user.username,
      email: user.email,
      role: user.role,
    };
    
    // @ts-ignore - TypeScript overload issue with jwt.sign
    const token = jwt.sign(payload, process.env.JWT_SECRET || "default_secret", { expiresIn: "24h" });

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

/**
 * @route   POST /api/register
 * @desc    Register new user
 * @access  Public
 */
export const register = async (req: Request, res: Response) => {
  try {
    const { username, email, password, role } = req.body;

    // Validate input
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide username, email, and password",
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ username }, { email }],
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Username or email already exists",
      });
    }

    // Create new user
    const user = await User.create({
      username,
      email,
      password,
      role: role || "user",
    });

    // Generate token
    const payload = {
      id: String(user._id),
      username: user.username,
      email: user.email,
      role: user.role,
    };
    
    // @ts-ignore - TypeScript overload issue with jwt.sign
    const token = jwt.sign(payload, process.env.JWT_SECRET || "default_secret", { expiresIn: "24h" });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
