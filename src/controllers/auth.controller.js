import bcrypt from "bcrypt";
import prisma from "../db.js";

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