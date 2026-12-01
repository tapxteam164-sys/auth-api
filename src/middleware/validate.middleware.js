import { z } from "zod";

export const registerSchema = z.object({
    fullName: z.string().trim().min(2, "Enter your full name").max(100),
    email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email")),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .refine((value) => Buffer.byteLength(value) <= 72, "Password is too long"),
    dateOfBirth: z.iso
        .date("Use this date format: YYYY-MM-DD")
        .refine((value) => new Date(value) <= new Date(), "Date cannot be in the future")
        .optional(),
    school: z.string().trim().max(150).optional(),
    occupation: z.string().trim().max(100).optional(),
    income: z.number().int().min(0).max(2147483647).optional(),
});

export const loginSchema = z.object({
    email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email")),
    password: z.string().min(1, "Enter your password"),
});

export const validate = (schema) => (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
        return res.status(400).json({
            message: "Invalid input",
            errors: result.error.issues.map((issue) => ({
                field: issue.path.join("."),
                message: issue.message,
            })),
        });
    }

    req.body = result.data;
    next();
};