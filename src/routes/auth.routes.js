import { Router } from "express";
import { register, login, getMe, logout, oauthCallback } from "../controllers/auth.controller.js";
import { validate, registerSchema, loginSchema } from "../middleware/validate.middleware.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import passport from "../config/passport.js";

const router = Router();

const handleOAuth = (strategy) => (req, res, next) => {
    passport.authenticate(strategy, { session: false }, (err, user, info) => {
        if (err || !user) {
           return res.redirect(
            `${process.env.CLIENT_URL}/login?error=${encodeURIComponent(info?.message || "Login failed")}`);  
        }
        req.user = user;
        next();
    })(req, res, next);
};

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.get("/me", requireAuth, getMe);
router.post("/logout", logout);

router.get(
    "/google",
    passport.authenticate("google", { scope: ["profile", "email"], session: false })
);
router.get("/google/callback", handleOAuth("google"), oauthCallback);

router.get(
    "/github",
    passport.authenticate("github", { scope: ["user:email"], session: false })
);
router.get("/github/callback", handleOAuth("github"), oauthCallback);

export default router;