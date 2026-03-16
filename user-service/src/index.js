const express = require("express");
const cors = require("cors");
const userRoutes = require("./routes/users");

const app = express();

app.use(cors());
app.use(express.json());

// เปลี่ยนให้ตรงตามหน้าที่ของ User Service
app.use("/api/users", userRoutes);

// ใช้พอร์ต 3003 ตามที่ระบุใน docker-compose
const PORT = process.env.PORT || 3003;
app.listen(PORT, () => {
  console.log(`User Service running on port ${PORT}`);
});