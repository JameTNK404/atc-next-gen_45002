import express from "express";
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getLowStockProducts,
  getTotalProductValue,
} from "../controllers/productController";
import { authenticate } from "../middleware/auth";

const router = express.Router();

/**
 * Product Routes
 * All routes require JWT authentication
 */

// Stats routes (must be before /:id route)
router.get("/stats/total-value", authenticate, getTotalProductValue);
router.get("/low-stock", authenticate, getLowStockProducts);

// CRUD routes
router.get("/", authenticate, getAllProducts);
router.get("/:id", authenticate, getProductById);
router.post("/", authenticate, createProduct);
router.put("/:id", authenticate, updateProduct);
router.delete("/:id", authenticate, deleteProduct);

export default router;
