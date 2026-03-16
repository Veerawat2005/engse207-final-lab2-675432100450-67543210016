const { Pool } = require("pg");

// แยกค่าจาก DATABASE_URL เพื่อความแม่นยำ
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // เพิ่มการตั้งค่าเพื่อป้องกันปัญหาการเชื่อมต่อใน Docker
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000
});

module.exports = pool;