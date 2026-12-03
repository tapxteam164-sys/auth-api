# Auth API

A full-stack authentication project. The backend uses Node.js, Express, Prisma and PostgreSQL (Supabase). The frontend uses React and TypeScript.

Users can create an account and sign in with **email and password**, **Google**, or **GitHub**. After signing in, a user can see their own profile.

The backend is in the main folder. The frontend is in the [`client`](./client) folder.

Built by Oyedemi Abdulsamad Abiola, Tech Pro.

## Why I built this

I wanted to understand how authentication really works. I did not want to only copy a login tutorial or hand the job to a service. I wanted to know what happens when someone clicks "Sign in with Google", where a password goes, and how a server remembers who you are.

So I built each part myself, one step at a time: registration, password hashing, login, tokens, cookies, protected routes, and then Google and GitHub login. This repo is the result, and the notes below explain how each part works.

## What it does

- Register with name, email and password, and optional details: date of birth, school, work and income
- Sign in with email and password
- Sign in with Google
- Sign in with GitHub
- Get your own profile (a protected route)
- Sign out
- Checks all input before it reaches the database

## How authentication works here

### 1. Email and password

1. The user sends their details to `POST /api/auth/register`.
2. The input is checked with Zod (valid email, password length, and so on).
3. The password is hashed with bcrypt. **The real password is never saved.**
4. The user is saved in the database. The reply never includes the password hash.
5. At login, bcrypt compares the typed password with the saved hash.
6. If they match, the server creates a token and sends it in a cookie.

For a wrong email or a wrong password, the server gives the same message, so it does not reveal which one was wrong.

### 2. Staying logged in (JWT in a cookie)

HTTP does not remember anyone between requests, so after login the server gives the user a signed token (JWT). It holds only the user's ID. It is signed with a secret, so changing it makes it invalid, and it expires after 1 day.

The token is stored in a cookie with these settings:

- `httpOnly`: JavaScript in the browser cannot read it
- `secure` in production: it is only sent over HTTPS
- `sameSite: lax`: it limits when other websites can cause it to be sent

For a protected route like `/api/auth/me`, a middleware reads the cookie, checks the token, and finds the user. The user ID comes from the token, never from something the user types.

### 3. Google and GitHub (OAuth)

1. The user visits `/api/auth/google` (or `/github`). The server sends them to Google or GitHub.
2. The user signs in **on Google or GitHub**. My app never sees their password there.
3. Google or GitHub sends the user back to my callback route with a one-time code.
4. Passport exchanges the code for the user's name and email.
5. If this Google or GitHub account has been used before, the user is logged in. If not, a new user is created.
6. The server sets the same token cookie as in the email flow, then redirects to the frontend.

**Accounts are not joined automatically.** If someone signs in with Google using an email that was already registered with a password, the server refuses. I did this because registration does not check that an email belongs to the person typing it. Joining accounts safely needs email verification, which is on my list.

## Tech stack

| Part | Tool |
|---|---|
| Frontend (in `client/`) | React, TypeScript, Vite |
| Server | Node.js, Express |
| Database | PostgreSQL on Supabase |
| ORM | Prisma 6 |
| Passwords | bcrypt |
| Tokens | jsonwebtoken |
| Google and GitHub | Passport (`passport-google-oauth20`, `passport-github2`) |
| Input checks | Zod |

The code is plain JavaScript with ES modules.

## API routes

All routes start with `/api/auth`.

| Method | Route | Needs login | What it does |
|---|---|---|---|
| POST | `/register` | No | Create an account |
| POST | `/login` | No | Sign in with email and password |
| GET | `/me` | Yes | Get your own profile |
| POST | `/logout` | No | Clear the login cookie |
| GET | `/google` | No | Start Google sign-in |
| GET | `/google/callback` | No | Where Google sends the user back |
| GET | `/github` | No | Start GitHub sign-in |
| GET | `/github/callback` | No | Where GitHub sends the user back |

### Example: register

`POST /api/auth/register`

```json
{
  "fullName": "Test User",
  "email": "test@example.com",
  "password": "TestPass12345",
  "dateOfBirth": "2005-03-14",
  "school": "Test School",
  "occupation": "Student",
  "income": 50000
}
```

Only `fullName`, `email` and `password` are required.

| Status | Meaning |
|---|---|
| 201 | Account created |
| 400 | Invalid input, with a list of the problems |
| 409 | Email is already registered |

### Example: login

`POST /api/auth/login`

```json
{
  "email": "test@example.com",
  "password": "TestPass12345"
}
```

| Status | Meaning |
|---|---|
| 200 | Login successful, and the cookie is set |
| 400 | Invalid input |
| 401 | Wrong email or password |

## Database

One table, `User`, defined in `prisma/schema.prisma`.

| Field | Type | Notes |
|---|---|---|
| id | Int | Primary key |
| fullName | String | |
| email | String | Unique |
| passwordHash | String? | Empty for Google and GitHub users |
| dateOfBirth | DateTime? | I store the date of birth, not the age, because age changes |
| school | String? | |
| occupation | String? | |
| income | Int? | Whole naira |
| googleId | String? | Unique |
| githubId | String? | Unique |
| createdAt | DateTime | Set automatically |

Row Level Security is turned on for the tables, with no policies. This blocks Supabase's public API from reading them. The server still works, because Prisma connects as the table owner.

## Project structure

```
client/                  React and TypeScript frontend (see client/README.md)
prisma/
  schema.prisma
  migrations/
src/
  server.js               App setup and start
  db.js                   Prisma client
  config/passport.js      Google and GitHub strategies
  routes/auth.routes.js   Which route runs which function
  controllers/            Request handling
  middleware/             Input checks and login check
  utils/cookie.js         Creates the login cookie
```

## Run it locally

You need Node.js 20 or newer, a free Supabase project, and a Google and a GitHub OAuth app.

**1. Install**

```bash
git clone https://github.com/tapxteam164-sys/auth-api.git
cd auth-api
npm install
```

**2. Create your `.env`**

Copy `.env.example` to `.env` and fill in the values (see the table below).

For the database, use Supabase's **Session pooler** connection string (port 5432). It works on normal IPv4 networks. If your password has special characters like `@` or `#`, encode them or use a simpler password.

To make a secret for `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

**3. Create the tables**

```bash
npx prisma migrate deploy
npx prisma generate
```

Then, in Supabase's SQL Editor, run this once. It locks Prisma's own history table:

```sql
ALTER TABLE "_prisma_migrations" ENABLE ROW LEVEL SECURITY;
```

**4. Start the server**

```bash
npm run dev
```

The API runs at `http://localhost:5000`.

**5. Start the frontend**

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`. Use `localhost`, not `127.0.0.1`, or the login cookie will not match.

### Environment variables

| Name | What it is |
|---|---|
| DATABASE_URL | Supabase Session pooler connection string |
| DIRECT_URL | The same string (used by Prisma when creating tables) |
| PORT | Server port, for example 5000 |
| JWT_SECRET | Long random text used to sign tokens |
| CLIENT_URL | Frontend address, for example http://localhost:5173 |
| GOOGLE_CLIENT_ID | From Google Cloud, OAuth client |
| GOOGLE_CLIENT_SECRET | From Google Cloud, OAuth client |
| GOOGLE_CALLBACK_URL | `http://localhost:5000/api/auth/google/callback` |
| GITHUB_CLIENT_ID | From GitHub, OAuth app |
| GITHUB_CLIENT_SECRET | From GitHub, OAuth app |
| GITHUB_CALLBACK_URL | `http://localhost:5000/api/auth/github/callback` |

The callback addresses must match exactly what you register with Google and GitHub. The `.env` file is never committed.

## Security choices

- Passwords are hashed with bcrypt (cost 12). Very long passwords are rejected, because bcrypt only reads the first 72 bytes.
- The login cookie is `httpOnly`, and `secure` in production.
- All input is checked with Zod, and unknown fields are dropped.
- The password hash is never sent in a reply.
- Login errors do not say whether the email or the password was wrong.
- Row Level Security blocks Supabase's public API from reading the tables.
- Secrets live in `.env`, which is in `.gitignore`.

## Known limits and what I want to add next

I want to be honest about what this project does not do yet:

- No email verification, so accounts from different sign-in methods are not joined
- No route to update a profile
- Logout removes the cookie, but does not cancel the token itself. A copied token works until it expires.
- No rate limiting yet, so password guessing is not limited
- No automated tests

Next: rate limiting, security headers with Helmet, email verification, profile updates, passkey login, and deployment.

## What I learned

- Why passwords are hashed and how a hash is compared
- How a token and a cookie keep a user logged in
- How the OAuth flow works, and why the callback address must be listed in advance
- Why `localhost`, ports and cookies matter during development
- How to use Prisma migrations and how to protect a Supabase database
- How to use Git and push my work in small steps

## Author

Oyedemi Abdulsamad Abiola, Tech Pro.
