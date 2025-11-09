import { Request, Response, NextFunction } from "express";

/**
 * Middleware: Server Uptime Logger
 * 
 * หน้าที่: ตรวจสอบและแสดงเวลาการทำงานของเซิร์ฟเวอร์ทุกครั้งที่มีการเรียก API
 * 
 * การทำงาน:
 * 1. ใช้ process.uptime() เพื่อดึงเวลาการทำงานของ Node.js process (เป็นวินาที)
 * 2. แสดงผลใน Console พร้อมกับข้อมูล:
 *    - Timestamp (ISO format)
 *    - HTTP Method (GET, POST, PUT, DELETE, etc.)
 *    - Request URL
 *    - Server Uptime (วินาที)
 * 3. เรียก next() เพื่อส่งต่อการทำงานไปยัง middleware หรือ route handler ถัดไป
 */
export const uptimeLogger = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const uptimeSeconds = process.uptime();
  const uptimeStr = `${uptimeSeconds.toFixed(2)}s`;
  
  console.log(
    `${new Date().toISOString()} - ${req.method} ${req.originalUrl} - Server Uptime: ${uptimeStr}`
  );
  
  next();
};
