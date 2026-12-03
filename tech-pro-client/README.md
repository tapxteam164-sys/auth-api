# Tech Pro client

React and TypeScript frontend for the Tech Pro auth API.

## Run it

1. Start the backend on port 5000.
2. In this folder:

```bash
npm install
npm run dev
```

3. Open http://localhost:5173 (use `localhost`, not `127.0.0.1`).

## Pages

| Page | Route | Backend routes used |
|---|---|---|
| Sign in | `/login` | POST /api/auth/login, GET /api/auth/google, GET /api/auth/github |
| Create account | `/register` | POST /api/auth/register, then login |
| Welcome | `/welcome` | GET /api/auth/me, POST /api/auth/logout |

In development, Vite sends every `/api` request to http://localhost:5000, so cookies work without extra CORS setup.
When you deploy, set `VITE_API_URL` to your backend address.
