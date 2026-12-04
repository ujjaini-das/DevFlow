require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./src/config/db");
const taskRoutes = require("./src/routes/taskRoutes");
const projectRoutes = require("./src/routes/projectRoutes");
const authRoutes = require("./src/routes/authRoutes");

const app = express();

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/", function(req, res) {
    res.send("Welcome to DevFlow Backend!");
});

app.get("/api/health", function(req, res) {
    res.status(200).json({
        success: true,
        message: "DevFlow backend is running",
        status: "OK"
    });
});

app.use("/api/tasks", taskRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/auth", authRoutes);

const startServer = async function() {
    await connectDB();

    app.listen(PORT, function() {
        console.log(`DevFlow server running on port ${PORT}`);
    });
};

startServer();