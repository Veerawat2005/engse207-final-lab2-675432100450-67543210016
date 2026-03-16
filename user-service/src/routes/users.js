const express = require("express");
const pool = require("../db/db");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/health",(req,res)=>{
  res.json({status:"user-service OK"});
});

router.get("/me",auth,async(req,res)=>{

  const userId = req.user.sub;

  let result = await pool.query(
    "SELECT * FROM user_profiles WHERE user_id=$1",
    [userId]
  );

  if(result.rows.length === 0){

    await pool.query(
      "INSERT INTO user_profiles(user_id,username,email,role) VALUES($1,$2,$3,$4)",
      [req.user.sub,req.user.username,req.user.email,req.user.role]
    );

    result = await pool.query(
      "SELECT * FROM user_profiles WHERE user_id=$1",
      [userId]
    );
  }

  res.json(result.rows[0]);

});

router.put("/me",auth,async(req,res)=>{

  const {display_name,bio,avatar_url} = req.body;

  await pool.query(
    `UPDATE user_profiles 
     SET display_name=$1,bio=$2,avatar_url=$3
     WHERE user_id=$4`,
     [display_name,bio,avatar_url,req.user.sub]
  );

  res.json({message:"profile updated"});
});

router.get("/",auth,async(req,res)=>{

  if(req.user.role !== "admin"){
    return res.status(403).json({error:"admin only"});
  }

  const result = await pool.query(
    "SELECT * FROM user_profiles"
  );

  res.json(result.rows);
});

module.exports = router;