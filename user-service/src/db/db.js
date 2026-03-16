const { Pool } = require("pg");

const pool = new Pool({
  // เปลี่ยนมาใช้ connectionString เพื่อดึงค่าจาก Environment Variable ใน Docker
  connectionString: process.env.DATABASE_URL
});

module.exports = pool;