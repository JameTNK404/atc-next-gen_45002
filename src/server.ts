/**
 * ATC Next Gen API - Online Shop Management System
 * Backend API Server with JWT Authentication and MongoDB Integration
 */

import express, { Request, Response } from "express";
import dotenv from "dotenv";
import connectDB from "./config/db";
import { uptimeLogger } from "./middleware/uptime";
import authRoutes from "./routes/authRoutes";
import productRoutes from "./routes/productRoutes";

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Apply uptime logger middleware to all routes
app.use(uptimeLogger);

// Connect to MongoDB
connectDB();

/**
 * @route   GET /api/status
 * @desc    Check server status
 * @access  Public
 */
app.get("/api/status", (req: Request, res: Response) => {
  res.json({
    server: "ATC Next Gen API",
    version: "1.0.0",
    status: "running",
    timestamp: new Date().toISOString(),
    uptime: `${process.uptime().toFixed(2)}s`,
  });
});

// API Routes
app.use("/api", authRoutes);
app.use("/api/products", productRoutes);

// Root route
app.get("/", (req: Request, res: Response) => {
  res.json({
    message: "Welcome to ATC Next Gen API - Online Shop Management System",
    version: "1.0.0",
    endpoints: {
      status: "GET /api/status",
      auth: {
        login: "POST /api/login",
        register: "POST /api/register",
      },
      products: {
        getAll: "GET /api/products",
        getById: "GET /api/products/:id",
        create: "POST /api/products",
        update: "PUT /api/products/:id",
        delete: "DELETE /api/products/:id",
        lowStock: "GET /api/products/low-stock",
        totalValue: "GET /api/products/stats/total-value",
      },
    },
    note: "All product routes require JWT authentication (Bearer token)",
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Server is running on port ${PORT}`);
  console.log(`📍 API Status: http://localhost:${PORT}/api/status`);
  console.log(`📚 API Docs: http://localhost:${PORT}/\n`);
});

export default app;
