import "dotenv/config";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import prisma from "../db.js";

passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: process.env.GOOGLE_CALLBACK_URL,
        },
        async (accessToken, refreshToken, profile, done) => {
            try {
                let user = await prisma.user.findUnique({
                    where: { googleId: profile.id },
                });
                if (user) return done(null, user);

                const emailInfo = profile.emails?.[0];
                if (!emailInfo?.value || !emailInfo.verified) {
                    return done(null, false, { message: "Google email is not verified" });
                }
                const email = emailInfo.value.toLowerCase();

                const existing = await prisma.user.findUnique({ where: { email } });
                if (existing) {
                    return done(null, false, {
                        message: "This email is already registered. Log in with your password.",
                    });
                }

                user = await prisma.user.create({
                    data: {
                        fullName: profile.displayName || email,
                        email,
                        googleId: profile.id,
                    },
                });
                return done(null, user);
            } catch (error) {
                return done(error);
            }
        }
    )
);

export default passport;