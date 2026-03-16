const express = require("express");
const cors = require("cors");
const taskRoutes = require("./routes/tasks"); // ตรวจสอบชื่อไฟล์ในโฟลเดอร์ routes ให้ถูกต้อง

const app = express();

// 1. เปิดใช้งาน CORS
app.use(cors());

// 2. สำคัญมาก: บรรทัดนี้จะทำให้ดึงค่าจาก req.body (เช่น title) ได้
// หากไม่มีบรรทัดนี้ คุณจะเจอ Error 500 เหมือนที่เพิ่งเจอครับ
app.use(express.json());

// 3. ตั้งค่า Prefix สำหรับ Task Service
app.use("/api/tasks", taskRoutes);

// 4. ตั้งค่า Port (ใช้ 3002 ตาม docker-compose)
const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`Task Service running on port ${PORT}`);
});