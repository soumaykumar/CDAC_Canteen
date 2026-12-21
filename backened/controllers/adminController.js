const db = require("../db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// ADMIN REGISTRATION
exports.registerAdmin = async (req, res) => {
    try {
        const {
    name,
    email,
    employeeId,
    password,
    registrationCode
} = req.body || {};

        if (!name || !email || !employeeId || !password || !registrationCode) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        // Validate invitation code
        if (registrationCode !== process.env.ADMIN_INVITE_CODE) {
            return res.status(403).json({
                success: false,
                message: "Invalid admin invitation code"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const sql = `
            INSERT INTO admins (name, email, employee_id, password)
            VALUES (?, ?, ?, ?)
        `;

        db.query(
            sql,
            [name.trim(), email.trim().toLowerCase(), employeeId.trim(), hashedPassword],
            (err, result) => {
                if (err) {
                    if (err.code === "ER_DUP_ENTRY") {
                        return res.status(409).json({
                            success: false,
                            message: "Email or employee ID already exists"
                        });
                    }

                    console.error(err);
                    return res.status(500).json({
                        success: false,
                        message: "Registration failed"
                    });
                }

                return res.status(201).json({
                    success: true,
                    message: "Admin registered successfully",
                    adminId: result.insertId
                });
            }
        );

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Server error during registration"
        });
    }
};


// ADMIN LOGIN
exports.loginAdmin = (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Email and password are required"
        });
    }

    const sql = "SELECT * FROM admins WHERE email = ?";

    db.query(sql, [email.trim().toLowerCase()], async (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({
                success: false,
                message: "Database error"
            });
        }

        if (results.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        try {
            const admin = results[0];

            const validPassword = await bcrypt.compare(
                password,
                admin.password
            );

            if (!validPassword) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid email or password"
                });
            }

            const token = jwt.sign(
                {
                    id: admin.id,
                    role: "admin"
                },
                process.env.JWT_SECRET,
                { expiresIn: "1h" }
            );

            return res.status(200).json({
                success: true,
                message: "Admin login successful",
                token,
                admin: {
                    id: admin.id,
                    name: admin.name,
                    email: admin.email
                }
            });

        } catch (error) {
            console.error(error);
            return res.status(500).json({
                success: false,
                message: "Login failed"
            });
        }
    });
};
