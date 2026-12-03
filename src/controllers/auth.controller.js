import bcrypt from "bcrypt";
import prisma from "../db.js";
import jwt from "jsonwebtoken";
import { setAuthCookie } from "../utils/cookie.js";

export const register = async (req, res) => {
    try {
        const { password, dateOfBirth, ...userData } = req.body;

        const passwordHash = await bcrypt.hash(password, 12);

        const user = await prisma.user.create({
            data: {
                ...userData,
                passwordHash,
                dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
            },
            select: {
                id: true,
                fullName: true,
                email: true,
                createdAt: true,
            },
        });

        res.status(201).json({ message: "Account created", user });
    } catch (error) {
        if (error.code === "P2002") {
            return res.status(409).json({ message: "Email is already registered" });
        }

        console.error("Register failed:", error.code || error.name);
        res.status(500).json({ message: "Something went wrong" });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await prisma.user.findUnique({ where: { email } });

        const passwordMatches = user?.passwordHash
            ? await bcrypt.compare(password, user.passwordHash)
            : false;

        if (!passwordMatches) {
            return res.status(401).json({ message: "Wrong email or password" });
        }

        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
            expiresIn: "1d",
        });

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000,
        });

        res.json({
            message: "Login successful",
            user: { id: user.id, fullName: user.fullName, email: user.email },
        });
    } catch (error) {
        console.error("Login failed:", error.code || error.name);
        res.status(500).json({ message: "Something went wrong" });
    }
};

export const getMe = async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.userId },
            select: {
                id: true,
                fullName: true,
                email: true,
                dateOfBirth: true,
                school: true,
                occupation: true,
                income: true,
                createdAt: true,
            },
        });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json({ message: `Welcome, ${user.fullName}`, user });
    } catch (error) {
        console.error("Get profile failed:", error.code || error.name);
        res.status(500).json({ message: "Something went wrong" });
    }
};

export const logout = (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
    });

    res.json({ message: "Logout successful" });
};

export const oauthCallback = (req, res) => {
    setAuthCookie(res, req.user.id);
    res.redirect(`${process.env.CLIENT_URL}/welcome`);
};