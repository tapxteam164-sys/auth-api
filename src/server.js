import "dotenv/config";
import express from "express";
import authRoutes from "./routes/auth.routes.js";
import cookieParser from "cookie-parser";

const PORT = process.env.PORT || 5000;

const app = express();
app.set("trust proxy", 1);

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
    res.send("Auth API is running");
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});