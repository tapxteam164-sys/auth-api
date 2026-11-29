import express from "express";
import "dotenv/config";
import prisma from "./db.js";

const PORT = process.env.PORT || 5000;

const app = express();

app.get("/", (req, res) => {
    res.send("Auth API is running");
});

app.get("/db-test", async (req, res) => {
    try {
        const totalUsers = await prisma.user.count();
        res.json({ totalUsers });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Database error" });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});