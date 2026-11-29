import express from "express";
import "dotenv/config";

const PORT = process.env.PORT || 5000;

const app = express();

app.get("/", (req, res) => {
    res.send("Auth API is running");
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});