# Tech Pro Client

The frontend for the Auth API in the main folder of this repo. It is built with React and TypeScript.

Built by Oyedemi Abdulsamad Abiola, Tech Pro.

## Why I built this

I built the Auth API to understand how authentication works. This client lets me use it like a real person would: create an account, sign in with email, Google or GitHub, and see my own profile. It also shows how a frontend works with cookie-based login.

## Pages

| Page | Route | Backend routes it uses |
|---|---|---|
| Sign in | `/login` | `POST /api/auth/login`, `GET /api/auth/google`, `GET /api/auth/github` |
| Create account | `/register` | `POST /api/auth/register`, then login |
| Welcome | `/welcome` | `GET /api/auth/me`, `POST /api/auth/logout` |

- **Sign in** also shows an error if Google or GitHub login fails. The backend sends the user back with `?error=...`.
- **Create account** has two steps. Step 1 asks for name, email and password. Step 2 asks for the optional details: date of birth, school, work and income.
- **Welcome** shows the saved details of the logged-in user. It can only be opened when logged in.

## How it works with the backend

- The app does not store a token. The backend sets an `httpOnly` cookie, which JavaScript cannot read. Every request is sent with `credentials: "include"`, so the browser adds the cookie.
- When the app opens, it calls `GET /api/auth/me`. If that works, the user is logged in. If it gives 401, they are not.
- `ProtectedRoute` sends logged-out people to `/login`. `PublicOnly` sends logged-in people away from the login and register pages.
- The backend does not log a user in after registration, so the client logs in straight after.
- Google and GitHub buttons are normal links, not `fetch` calls, because the browser must leave the site to visit Google or GitHub.
- Server messages for each field (like "Enter a valid email") are shown under that field.

## Tech stack

- React 19 and TypeScript
- Vite
- React Router
- Plain CSS with no UI library

## Run it locally

1. Start the Auth API (the backend, in the folder above this one) on port 5000, with `CLIENT_URL="http://localhost:5173"` in its `.env`.
2. In this folder (`client`):

```bash
npm install
npm run dev
```

3. Open `http://localhost:5173`. Use `localhost`, not `127.0.0.1`, or the login cookie will not match.

In development, Vite sends every `/api` request to `http://localhost:5000` (see `vite.config.ts`). Because the browser thinks everything comes from one place, cookies work without extra CORS setup.

When you deploy, set `VITE_API_URL` to the address of your backend.

## Project structure

```
src/
  main.tsx              Starts the app
  App.tsx               Routes
  api.ts                All calls to the backend
  AuthContext.tsx       Who is logged in
  types.ts              TypeScript types
  lib.ts                Small helpers (dates, money, greeting)
  styles.css            All styles
  components/           Field, AuthLayout, OAuthButtons, route guards
  pages/                Login, Register, Welcome, NotFound
```

## Design

I wanted it to look like something a person made, so there are no icons and no UI kit. It uses a warm paper background, dark ink text and one green accent. The headings use a serif font, and the text uses a plain sans-serif font. Animations are small (text rising in, an underline on focused inputs, a slide between steps), and they turn off for people who use "reduce motion".

## What I want to add

- Update profile (needs a new backend route)
- Passkey login
- Deployment

## Author

Oyedemi Abdulsamad Abiola, Tech Pro.
