
const express = require("express");
const cors = require("cors");

const app = express();

app.use(
    cors({
        origin: "http://localhost:5173",
        methods: ["GET", "POST", "PUT", "DELETE"],
        allowedHeaders: ["Content-Type"]
    })
);

app.use(express.json());

// Import routes
const userRoutes = require("./routes/userRoutes");

// User APIs
app.use("/api/users", userRoutes);

// Test route
app.get("/", (req, res) => {
    res.send("Campus Crave Backend is Running!");
});

// Start server
app.listen(5000, () => {
    console.log("Server running on port 5000");
});
