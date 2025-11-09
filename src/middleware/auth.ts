import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

/**
 * Middleware: JWT Authentication
 * 
 * หน้าที่: ตรวจสอบ JWT Token เพื่อยืนยันตัวตนของผู้ใช้
 * 
 * การทำงาน:
 * 1. ดึง Token จาก Header "Authorization" ในรูปแบบ "Bearer <token>"
 * 2. ตรวจสอบว่ามี Token หรือไม่
 * 3. Verify Token ด้วย JWT_SECRET
 * 4. ถ้า Token ถูกต้อง จะเก็บข้อมูลผู้ใช้ใน req.user
 * 5. ส่งต่อไปยัง route handler ถัดไป
 * 
 * การใช้งาน:
 * - แนบ Token ใน Header: Authorization: Bearer <your_token>
 * - ถ้าไม่มี Token หรือ Token ไม่ถูกต้อง จะ return 401 Unauthorized
 */

export interface AuthRequest extends Request {
  user?: {
    id: string;
    username: string;
    email: string;
    role: string;
  };
}

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No token provided.",
      });
    }

    // Extract token
    const token = authHeader.split(" ")[1];

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "") as {
      id: string;
      username: string;
      email: string;
      role: string;
    };

    // Attach user info to request
    (req as AuthRequest).user = decoded;
    
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};
