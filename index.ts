import express from "express";
import dotenv from "dotenv";
import connectDB from "./src/config/db";
import authRoutes from "./src/routes/authRoutes";
import productRoutes from "./src/routes/productRoutes";

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
const port = process.env.PORT ? Number(process.env.PORT) : 3000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware: log process.uptime() on every request
const uptimeLogger = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const uptimeSeconds = process.uptime();
  const uptimeStr = `${uptimeSeconds.toFixed(2)}s`;
  // Show in console every time an API is called
  console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl} - Server Uptime: ${uptimeStr}`);
  next();
};

app.use(uptimeLogger);

// Routes
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to ATC Next Gen API",
    version: "1.0.0",
    endpoints: {
      status: "/api/status",
      auth: {
        login: "POST /api/login",
        register: "POST /api/register"
      },
      products: {
        getAll: "GET /api/products",
        getById: "GET /api/products/:id",
        create: "POST /api/products",
        update: "PUT /api/products/:id",
        delete: "DELETE /api/products/:id",
        lowStock: "GET /api/products/low-stock",
        totalValue: "GET /api/products/stats/total-value"
      }
    }
  });
});

// Status endpoint
app.get("/api/status", (req, res) => {
  res.json({
    server: "ATC Next Gen API",
    version: "1.0.0",
    status: "running",
    timestamp: new Date().toISOString(),
    uptime: `${process.uptime().toFixed(2)}s`
  });
});

// API Routes
app.use("/api", authRoutes);
app.use("/api/products", productRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

// Start server
app.listen(port, () => {
  console.log(`🚀 ATC Next Gen API Server running on port ${port}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`⏰ Started at: ${new Date().toISOString()}`);
});
