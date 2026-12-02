import { Router } from "express";
import { register, login, getMe, logout } from "../controllers/auth.controller.js";
import { validate, registerSchema, loginSchema } from "../middleware/validate.middleware.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import passport from "../config/passport.js";
import { googleCallback } from "../controllers/auth.controller.js";

const router = Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.get("/me", requireAuth, getMe);
router.post("/logout", logout);

router.get(
    "/google",
    passport.authenticate("google", { scope: ["profile", "email"], session: false })
);

router.get(
    "/google/callback",
    (req, res, next) => {
        passport.authenticate("google", { session: false }, (err, user, info) => {
            if (err || !user) {
                return res.status(401).json({
                    message: info?.message || "Google login failed",
                });
            }
            req.user = user;
            next();
        })(req, res, next);
    },
    googleCallback
);

export default router;