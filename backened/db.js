require("dotenv").config();

const mysql = require("mysql2");

const db = mysql.createConnection({
<<<<<<< HEAD
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
=======
    host: "localhost",
    user: "root",
    password: "sk123",
    database: "react_db"
>>>>>>> 436282886672922d474fb8b72abb5d739364cb7d
});

db.connect((err) => {
    if (err) {
        console.log("Database connection failed:", err);
        return;
    }

    console.log("MySQL Connected Successfully!");
});

module.exports = db;
