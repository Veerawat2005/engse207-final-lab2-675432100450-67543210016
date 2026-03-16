const { Pool } = require("pg");

const pool = new Pool({
  // ดึงค่ารวดเดียวจาก DATABASE_URL: postgres://admin:secret@task-db:5432/taskdb
  connectionString: process.env.DATABASE_URL
});

module.exports = pool;