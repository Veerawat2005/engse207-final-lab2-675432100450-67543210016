const express = require("express");
const pool = require("../db/db");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/health",(req,res)=>{
  res.json({status:"task-service OK"});
});

router.get("/",auth,async(req,res)=>{

  const result = await pool.query(
    "SELECT * FROM tasks WHERE user_id=$1",
    [req.user.sub]
  );

  res.json(result.rows);
});

router.post("/",auth,async(req,res)=>{

  const {title,description,priority} = req.body;

  const result = await pool.query(
    `INSERT INTO tasks(user_id,title,description,priority)
     VALUES($1,$2,$3,$4) RETURNING *`,
    [req.user.sub,title,description,priority]
  );

  res.json(result.rows[0]);
});

module.exports = router;