const express = require("express");
const router = express.Router();
const db = require("../db");
const bcrypt = require("bcrypt");

// Register user

router.post("/register", async (req, res) => {

    const {category,studentId,fullName,email,phone, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    console.log(category,studentId,fullName,email,phone, password);

    try {

        let sql;
        let values;

        if(category == "PG Diploma"){

              sql = `
            INSERT INTO pgDiploma (category,studentId,fullName, email,phone, password)
            VALUES (?, ?, ?,?, ?, ?)
        `;
         values = [
                category,
                studentId,
                fullName,
                email,
                phone,
                hashedPassword
            ];
        
    }

    else if(category == "mca"){

              sql = `
            INSERT INTO mca (category,studentId,fullName, email,phone, password)
            VALUES (?, ?, ?,?, ?, ?)
        `;
         values = [
                category,
                studentId,
                fullName,
                email,
                phone,
                hashedPassword
            ];
        
    }

     else if(category == "bca"){

              sql = `
            INSERT INTO bca (category,studentId,fullName, email,phone, password)
            VALUES (?, ?, ?,?, ?, ?)
        `;
         values = [
                category,
                studentId,
                fullName,
                email,
                phone,
                hashedPassword
            ];
        
    }

     else {
            return res.status(400).json({
                message: "Invalid category"
            });
        }

    
     db.query(sql, values, (err, result) => {

            if (err) {

                if (err.code === "ER_DUP_ENTRY") {
                    return res.status(409).json({
                        message: "Email already exists"
                    });
                }

                console.log(err);

                return res.status(500).json({
                    message: "Database error"
                });
            }

            res.status(201).json({
                message: `${category} registered successfully`,
                userId: result.insertId
            });

        });

    } catch (error) {

        res.status(500).json({
            message: "Server error"
        });

    }

});


       

module.exports = router;