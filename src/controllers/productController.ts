import { Response } from "express";
import Product from "../models/Product";
import { AuthRequest } from "../middleware/auth";

/**
 * Product Controller
 * จัดการ CRUD operations สำหรับสินค้า
 */

/**
 * @route   GET /api/products
 * @desc    Get all products
 * @access  Private (requires JWT)
 */
export const getAllProducts = async (req: AuthRequest, res: Response) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    console.error("Get products error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

/**
 * @route   GET /api/products/:id
 * @desc    Get single product by ID
 * @access  Private (requires JWT)
 */
export const getProductById = async (req: AuthRequest, res: Response) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error("Get product error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

/**
 * @route   POST /api/products
 * @desc    Create new product
 * @access  Private (requires JWT)
 */
export const createProduct = async (req: AuthRequest, res: Response) => {
  try {
    const { name, price, stock, description } = req.body;

    // Validate input
    if (!name || !price || stock === undefined) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, price, and stock",
      });
    }

    const product = await Product.create({
      name,
      price,
      stock,
      description,
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    });
  } catch (error) {
    console.error("Create product error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

/**
 * @route   PUT /api/products/:id
 * @desc    Update product
 * @access  Private (requires JWT)
 */
export const updateProduct = async (req: AuthRequest, res: Response) => {
  try {
    const { name, price, stock, description } = req.body;

    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    product = await Product.findByIdAndUpdate(
      req.params.id,
      { name, price, stock, description },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: product,
    });
  } catch (error) {
    console.error("Update product error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

/**
 * @route   DELETE /api/products/:id
 * @desc    Delete product
 * @access  Private (requires JWT)
 */
export const deleteProduct = async (req: AuthRequest, res: Response) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    await Product.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete product error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

/**
 * @route   GET /api/products/low-stock
 * @desc    Get products with stock < 10
 * @access  Private (requires JWT)
 */
export const getLowStockProducts = async (req: AuthRequest, res: Response) => {
  try {
    const products = await Product.find({ stock: { $lt: 10 } }).sort({
      stock: 1,
    });

    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    console.error("Get low stock products error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

/**
 * @route   GET /api/products/stats/total-value
 * @desc    Get total value of all products (sum of price * stock)
 * @access  Private (requires JWT)
 */
export const getTotalProductValue = async (req: AuthRequest, res: Response) => {
  try {
    const result = await Product.aggregate([
      {
        $group: {
          _id: null,
          totalValue: {
            $sum: { $multiply: ["$price", "$stock"] },
          },
          totalProducts: { $sum: 1 },
          totalStock: { $sum: "$stock" },
        },
      },
    ]);

    const stats = result.length > 0 ? result[0] : {
      totalValue: 0,
      totalProducts: 0,
      totalStock: 0,
    };

    res.status(200).json({
      success: true,
      data: {
        totalValue: stats.totalValue,
        totalProducts: stats.totalProducts,
        totalStock: stats.totalStock,
      },
    });
  } catch (error) {
    console.error("Get total product value error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
