# Tourism Frontend (Auth)

React + Vite frontend for the tourism marketplace backend, starting with
login/signup.

## Setup

```bash
npm install
cp .env.example .env    # set VITE_API_URL to your NestJS backend
npm run dev
```

Runs at http://localhost:5173. Make sure your backend has CORS enabled
for this origin.

## Wiring to your backend

`src/api/auth.js` assumes:

- `POST /auth/login` — body `{ email, password }` — returns `{ access_token, user }`
- `POST /auth/register` — body `{ name, email, password }` — returns `{ access_token, user }`

If your `auth.ts` module uses different routes, field names, or response
shapes, update `src/api/auth.js` and `src/context/AuthContext.jsx` to match.

## What's here

- `src/pages/Login.jsx`, `src/pages/Signup.jsx` — auth forms
- `src/context/AuthContext.jsx` — holds the logged-in user, stores the JWT in
  localStorage, exposes `login`, `register`, `logout`
- `src/components/AuthLayout.jsx` — the split-screen layout shared by both
  auth pages
- `src/components/RequireAuth.jsx` — redirects to `/login` if not signed in
- `src/pages/Home.jsx` — placeholder landing page after login; this is where
  hotels/vehicles/destinations listings will plug in next

## Next steps

- Hotels, vehicles, destinations listing pages
- Cart + payment flow
- Driver-cars booking
