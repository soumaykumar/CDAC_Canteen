const express = require("express");
const router = express.Router();
const db = require("../db");
const bcrypt = require("bcrypt");

// Category table mapping
const tables = {
    "PG Diploma": "pgDiploma",
    "MCA": "mca",
    "MBA": "mba"
};

// LOGIN API
router.post("/login", (req, res) => {

    const { category, studentId, password } = req.body;

    if (!category || !studentId || !password) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    const tableName = tables[category];

    if (!tableName) {
        return res.status(400).json({
            message: "Invalid category"
        });
    }

    const sql = `SELECT * FROM ${tableName} WHERE studentId = ?`;

    db.query(sql, [studentId.trim()], async (err, result) => {

        if (err) {
            console.log(err);
            return res.status(500).json({
                message: "Database error"
            });
        }

        if (result.length === 0) {
            return res.status(401).json({
                message: "Student ID not found"
            });
        }

        try {
            const student = result[0];

            const isMatch = await bcrypt.compare(
                password,
                student.password
            );

            if (!isMatch) {
                return res.status(401).json({
                    message: "Invalid password"
                });
            }

            return res.status(200).json({
                message: "Login successful",
                student: {
                    studentId: student.studentId,
                    fullName: student.fullName,
                    category: student.category,
                    email: student.email,
                    phone: student.phone
                }
            });

        } catch (error) {
            console.log(error);
            return res.status(500).json({
                message: "Login failed"
            });
        }
    });
});


// REGISTER API
router.post("/register", async (req, res) => {

    const {
        category,
        studentId,
        fullName,
        email,
        phone,
        password
    } = req.body;

    if (!category || !studentId || !fullName ||
        !email || !phone || !password) {

        return res.status(400).json({
            message: "All fields are required"
        });
    }

    const tableName = tables[category];

    if (!tableName) {
        return res.status(400).json({
            message: "Invalid category"
        });
    }

    if (password.length < 8) {
        return res.status(400).json({
            message: "Password must contain at least 8 characters"
        });
    }

    if (!/^\d{10}$/.test(phone)) {
        return res.status(400).json({
            message: "Enter a valid 10-digit phone number"
        });
    }

    try {

        // Check existing student ID or email
        const checkSql = `
            SELECT studentId FROM ${tableName}
            WHERE studentId = ? OR email = ?
        `;

        db.query(
            checkSql,
            [studentId.trim(), email.trim()],
            async (err, result) => {

                if (err) {
                    console.log(err);
                    return res.status(500).json({
                        message: "Database error"
                    });
                }

                if (result.length > 0) {
                    return res.status(409).json({
                        message: "Student ID or Email already registered"
                    });
                }

                try {

                    // Encrypt password
                    const hashedPassword = await bcrypt.hash(password, 10);

                    // Insert student details
                    const insertSql = `
                        INSERT INTO ${tableName}
                        (category, studentId, fullName, email, phone, password)
                        VALUES (?, ?, ?, ?, ?, ?)
                    `;

                    const values = [
                        category,
                        studentId.trim(),
                        fullName.trim(),
                        email.trim(),
                        phone.trim(),
                        hashedPassword
                    ];

                    db.query(insertSql, values, (err, result) => {

                        if (err) {
                            console.log(err);
                            return res.status(500).json({
                                message: "Registration failed"
                            });
                        }

                        return res.status(201).json({
                            message: `${category} registered successfully`,
                            studentId: studentId.trim()
                        });

                    });

                } catch (error) {
                    console.log(error);
                    return res.status(500).json({
                        message: "Password encryption failed"
                    });
                }
            }
        );

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Server error"
        });
    }
});

module.exports = router;
