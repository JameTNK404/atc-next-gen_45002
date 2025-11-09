# ATC Next Gen API - ระบบจัดการร้านค้าออนไลน์ (Online Shop Management System)

## 📋 ภาพรวมโปรเจกต์

ระบบ Backend API สำหรับจัดการร้านค้าออนไลน์ ที่มีความปลอดภัยสูง พร้อมระบบ JWT Authentication และเชื่อมต่อกับ MongoDB

### ✨ คุณสมบัติหลัก
- ✅ REST API with Express.js + TypeScript
- ✅ JWT Authentication & Authorization
- ✅ MongoDB Database Integration
- ✅ CRUD Operations for Products
- ✅ Server Uptime Monitoring
- ✅ Secure Password Hashing (bcrypt)

---

## 🚀 การติดตั้งและรันโปรเจกต์

### 1. ติดตั้ง Dependencies
```bash
npm install
```

### 2. ตั้งค่า Environment Variables
สร้างไฟล์ `.env` และกำหนดค่าดังนี้:
```env
PORT=3000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/atcshop
JWT_SECRET=mysecretkey_atc_nextgen_2025
JWT_EXPIRE=24h
```

**หมายเหตุ:** แทนที่ `<username>` และ `<password>` ด้วยข้อมูลจริงจาก MongoDB Atlas

### 3. รันเซิร์ฟเวอร์
```bash
npm start
# หรือ
npm run dev
```

เซิร์ฟเวอร์จะรันที่: `http://localhost:3000`

---

## 📁 โครงสร้างโปรเจกต์

```
project/
├── src/
│   ├── config/
│   │   └── db.ts                 # MongoDB connection
│   ├── controllers/
│   │   ├── authController.ts     # Authentication logic
│   │   └── productController.ts  # Product CRUD logic
│   ├── middleware/
│   │   ├── auth.ts              # JWT authentication middleware
│   │   └── uptime.ts            # Server uptime logger
│   ├── models/
│   │   ├── User.ts              # User schema
│   │   ├── Product.ts           # Product schema
│   │   └── Order.ts             # Order schema
│   ├── routes/
│   │   ├── authRoutes.ts        # Auth endpoints
│   │   └── productRoutes.ts     # Product endpoints
│   └── server.ts                # Main server file
├── .env                         # Environment variables
├── package.json
├── tsconfig.json
└── README.md
```

---

## 📡 API Endpoints

### 🔓 Public Endpoints (ไม่ต้องใช้ Token)

#### 1. ตรวจสอบสถานะเซิร์ฟเวอร์
```http
GET /api/status
```

**Response:**
```json
{
  "server": "ATC Next Gen API",
  "version": "1.0.0",
  "status": "running",
  "timestamp": "2025-11-09T10:00:00.000Z",
  "uptime": "123.45s"
}
```

#### 2. ลงทะเบียนผู้ใช้ใหม่
```http
POST /api/register
Content-Type: application/json

{
  "username": "admin",
  "email": "admin@atc.com",
  "password": "admin123",
  "role": "admin"
}
```

#### 3. เข้าสู่ระบบ
```http
POST /api/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}
```

---

### 🔒 Protected Endpoints (ต้องใช้ JWT Token)

**หมายเหตุ:** ทุก Endpoint ต้องแนบ Token ใน Header:
```
Authorization: Bearer <your_token_here>
```

#### 4. ดึงสินค้าทั้งหมด
```http
GET /api/products
Authorization: Bearer <token>
```

#### 5. เพิ่มสินค้าใหม่
```http
POST /api/products
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Mechanical Keyboard",
  "price": 1590,
  "stock": 50,
  "description": "RGB Gaming Keyboard"
}
```

#### 6. แก้ไขข้อมูลสินค้า
```http
PUT /api/products/:id
Authorization: Bearer <token>
```

#### 7. ลบสินค้า
```http
DELETE /api/products/:id
Authorization: Bearer <token>
```

#### 8. ดึงสินค้าที่มี stock < 10
```http
GET /api/products/low-stock
Authorization: Bearer <token>
```

#### 9. คำนวณมูลค่ารวมสินค้าทั้งหมด
```http
GET /api/products/stats/total-value
Authorization: Bearer <token>
```

---

## 🔧 Part 1: หลักการทำงานของ Middleware

### Uptime Logger Middleware (`src/middleware/uptime.ts`)

**หน้าที่:**
- ตรวจสอบและบันทึกเวลาการทำงานของเซิร์ฟเวอร์ทุกครั้งที่มี Request เข้ามา

**การทำงาน:**
1. ใช้ `process.uptime()` เพื่อดึงเวลาการทำงานของ Node.js process (หน่วยเป็นวินาที)
2. แสดงผลใน Console พร้อมข้อมูล:
   - **Timestamp**: เวลาปัจจุบันในรูปแบบ ISO 8601
   - **HTTP Method**: GET, POST, PUT, DELETE, etc.
   - **Request URL**: path ที่ถูกเรียก
   - **Server Uptime**: เวลาการทำงานของเซิร์ฟเวอร์ตั้งแต่เริ่มรัน
3. เรียก `next()` เพื่อส่งต่อไปยัง middleware หรือ route handler ถัดไป

**ตัวอย่างผลลัพธ์ใน Console:**
```
2025-11-09T10:15:30.123Z - GET /api/status - Server Uptime: 45.67s
2025-11-09T10:15:35.456Z - POST /api/login - Server Uptime: 50.91s
```

**ประโยชน์:**
- ช่วยในการ Monitor และ Debug ระบบ
- ดูว่ามี Request อะไรเข้ามาบ้าง
- ตรวจสอบ Performance และเวลา Response

---

## 🔐 Part 2: หลักการทำงานของ JWT Authentication

### JWT (JSON Web Token) คืออะไร?

JWT เป็นมาตรฐานสำหรับการสร้าง Token ที่ปลอดภัย ใช้สำหรับยืนยันตัวตนและแลกเปลี่ยนข้อมูลระหว่าง Client และ Server

### โครงสร้าง JWT

JWT ประกอบด้วย 3 ส่วน คั่นด้วยจุด (.)

```
header.payload.signature
```

**ส่วนประกอบ:**
1. **Header**: ข้อมูลประเภท Token และ Algorithm ที่ใช้เข้ารหัส
2. **Payload**: ข้อมูลผู้ใช้ (id, username, role, etc.)
3. **Signature**: ลายเซ็นดิจิทัลเพื่อยืนยันความถูกต้อง

### ขั้นตอนการทำงานของ JWT ในระบบ

#### 1. Login (การเข้าสู่ระบบ)
```
Client                          Server
  |  POST /api/login              |
  |  { username, password }       |
  |------------------------------>|
  |                               | 
  |                               | 1. ตรวจสอบ username/password
  |                               | 2. Hash password และเปรียบเทียบ
  |                               | 3. สร้าง JWT Token
  |                               |
  |  { token, user }              |
  |<------------------------------|
```

#### 2. การใช้งาน Protected Routes
```
Client                          Server
  |  GET /api/products            |
  |  Authorization: Bearer token  |
  |------------------------------>|
  |                               | 1. ดึง Token จาก Header
  |                               | 2. Verify Token
  |                               | 3. ส่งข้อมูลกลับ
  |  { data: products[] }         |
  |<------------------------------|
```

### ความปลอดภัยของ JWT

1. **Secret Key (JWT_SECRET)** - ต้องเก็บเป็นความลับ
2. **Expiration Time** - กำหนดเวลาหมดอายุ
3. **HTTPS** - ควรใช้ HTTPS ในการส่ง Token

---

## 💾 Part 3: การเชื่อมต่อและการทำงานของ Database

### MongoDB Atlas Setup

1. สร้าง Cluster ใน MongoDB Atlas
2. Setup Database User และ Password
3. Get Connection String
4. แทนที่ `<password>` ด้วย password จริง

### Database Schemas

#### 1. User Schema
- `username`: ชื่อผู้ใช้ (unique)
- `email`: อีเมล (unique)
- `password`: รหัสผ่าน (hashed)
- `role`: บทบาท (admin/user)

#### 2. Product Schema
- `name`: ชื่อสินค้า
- `price`: ราคา (≥ 0)
- `stock`: จำนวนคงคลัง (≥ 0)
- `description`: คำอธิบาย

#### 3. Order Schema
- `userId`: Reference ไปยัง User
- `products`: Array ของสินค้าที่สั่งซื้อ
- `totalAmount`: ราคารวม
- `status`: สถานะคำสั่งซื้อ

### Database Queries ที่ทดสอบ

#### 1. ดึงสินค้าทั้งหมด
```typescript
const products = await Product.find().sort({ createdAt: -1 });
```

#### 2. ดึงสินค้าที่มี stock < 10
```typescript
const lowStock = await Product.find({ stock: { $lt: 10 } });
```

#### 3. รวมราคาสินค้าทั้งหมด
```typescript
const total = await Product.aggregate([
  { $group: { 
    _id: null, 
    totalValue: { $sum: { $multiply: ["$price", "$stock"] } }
  }}
]);
```

---

## 🧪 การทดสอบด้วย Postman / Hoppscotch

### ขั้นตอนการทดสอบ

1. **Register User** → รับ Token
2. **Login** → รับ Token
3. **Create Product** (ใช้ Token)
4. **Get All Products** (ใช้ Token)
5. **Get Low Stock** (ใช้ Token)
6. **Get Total Value** (ใช้ Token)

---

## 📦 Dependencies

- `express` - Web framework
- `mongoose` - MongoDB ODM
- `jsonwebtoken` - JWT authentication
- `bcryptjs` - Password hashing
- `dotenv` - Environment variables
- `typescript` - TypeScript support

---

## 👨‍💻 Author

**Thinnakrit Chankate**  
ATC Next Gen - Online Shop Management System  
Version 1.0.0

---

## 📄 License

MIT License
