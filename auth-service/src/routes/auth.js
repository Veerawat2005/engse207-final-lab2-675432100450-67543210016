const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("../db/db");

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // 1. ตรวจสอบว่าส่งค่ามาครบหรือไม่ (แก้ปัญหา bcrypt ล่ม)
    if (!username || !email || !password) {
      return res.status(400).json({ 
        error: "กรุณาระบุข้อมูลให้ครบ: username, email, และ password" 
      });
    }

    // 2. เข้ารหัสรหัสผ่าน
    const hash = await bcrypt.hash(password, 10);

    // 3. บันทึกลง Database
    const result = await pool.query(
      "INSERT INTO users(username, email, password_hash) VALUES($1, $2, $3) RETURNING id, username, email, role",
      [username, email, hash]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Register Error:", err.message);
    res.status(500).json({ error: "เกิดข้อผิดพลาดในการลงทะเบียน" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "กรุณาระบุ email และ password" });
    }

    const result = await pool.query(
      "SELECT * FROM users WHERE email=$1",
      [email]
    );

    const user = result.rows[0];
    if (!user) return res.status(401).json({ error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" });

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" });

    const token = jwt.sign(
      {
        sub: user.id,
        email: user.email,
        username: user.username,
        role: user.role
      },
      process.env.JWT_SECRET || "default_secret", // ป้องกันกรณีลืมตั้งค่า env
      { expiresIn: "1h" }
    );

    res.json({ token });
  } catch (err) {
    console.error("Login Error:", err.message);
    res.status(500).json({ error: "เกิดข้อผิดพลาดในการเข้าสู่ระบบ" });
  }
});

router.get("/health", (req, res) => {
  res.json({ status: "auth-service OK" });
});

module.exports = router;

// Middleware สำหรับตรวจ Token (แบบง่าย)
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ error: "ต้องเข้าสู่ระบบก่อน" });

  jwt.verify(token, process.env.JWT_SECRET || "default_secret", (err, user) => {
    if (err) return res.status(403).json({ error: "Token ไม่ถูกต้องหรือหมดอายุ" });
    req.user = user;
    next();
  });
};

// เส้นทางสำหรับดึงข้อมูลตัวเอง
router.get("/me", authenticateToken, (req, res) => {
  // ข้อมูล user ถูกเก็บไว้ใน req.user จาก middleware ด้านบนแล้ว
  res.json(req.user);
});