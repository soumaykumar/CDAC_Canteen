const express = require("express");
const router = express.Router();
const db = require("../db");
const bcrypt = require("bcrypt");

const app = express();

app.use(express.json());

// Login API
router.post("/login", (req, res) => {
  const { category, studentId, password } = req.body;

  console.log(category, studentId, password);

  if (!category || !studentId || !password) {
    return res.status(400).json({
      message: "All fields are required",
    });
  }

  // Select table according to category
  let tableName;

  switch (category) {
    case "PG Diploma":
      tableName = "pgDiploma";
      break;

    case "MCA":
      tableName = "mca";
      break;

    case "MBA":
      tableName = "mba";
      break;

    default:
      return res.status(400).json({
        message: "Invalid category",
      });
  }

  const sql = `SELECT * FROM ${tableName} WHERE studentId = ?`;

  db.query(sql, [studentId.trim()], async (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({
        message: "Database error",
      });
    }

    if (result.length === 0) {
      return res.status(401).json({
        message: "Student ID not found",
      });
    }

    try {
      const isMatch = await bcrypt.compare(password, result[0].password);

      if (!isMatch) {
        return res.status(401).json({
          message: "Invalid password",
        });
      }

      return res.status(200).json({
        message: "Login successful",
        student: {
          studentId: result[0].studentId,
          category: category,
        },
      });
    } catch (error) {
      console.log(error);
      return res.status(500).json({
        message: "Login failed",
      });
    }
  });
});

router.post("/register", async (req, res) => {
  const { category, studentId, fullName, email, phone, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);

  console.log(category, studentId, fullName, email, phone, password);

  try {
    let sql;
    let values;

    if (category == "PG Diploma") {
      sql = `
            INSERT INTO pgDiploma (category,studentId,fullName, email,phone, password)
            VALUES (?, ?, ?,?, ?, ?)
        `;
      values = [category, studentId, fullName, email, phone, hashedPassword];
    } else if (category == "MCA") {
      sql = `
            INSERT INTO mca (category,studentId,fullName, email,phone, password)
            VALUES (?, ?, ?,?, ?, ?)
        `;
      values = [category, studentId, fullName, email, phone, hashedPassword];
    } else if (category == "BCA") {
      sql = `
            INSERT INTO bca (category,studentId,fullName, email,phone, password)
            VALUES (?, ?, ?,?, ?, ?)
        `;
      values = [category, studentId, fullName, email, phone, hashedPassword];
    } else {
      return res.status(400).json({
        message: "Invalid category",
      });
    }

    db.query(sql, values, (err, result) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(409).json({
            message: "Email already exists",
          });
        }

        console.log(err);

        return res.status(500).json({
          message: "Database error",
        });
      }

      res.status(201).json({
        message: `${category} registered successfully`,
        userId: result.insertId,
      });
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
    });
  }
});

module.exports = router;
