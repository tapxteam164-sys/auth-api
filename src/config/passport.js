import "dotenv/config";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as GitHubStrategy } from "passport-github2";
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

passport.use(
    new GitHubStrategy(
        {
            clientID: process.env.GITHUB_CLIENT_ID,
            clientSecret: process.env.GITHUB_CLIENT_SECRET,
            callbackURL: process.env.GITHUB_CALLBACK_URL,
            scope: ["user:email"],
            allRawEmails: true,
        },
        async (accessToken, refreshToken, profile, done) => {
            try {
                let user = await prisma.user.findUnique({
                    where: { githubId: profile.id },
                });
                if (user) return done(null, user);

                const emailInfo = profile.emails?.find((e) => e.primary && e.verified);
                if (!emailInfo) {
                    return done(null, false, {
                        message: "Your GitHub account has no verified primary email",
                    });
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
                        fullName: profile.displayName || profile.username,
                        email,
                        githubId: profile.id,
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