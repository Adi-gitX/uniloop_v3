# Uniloop backend (demo)

This is a small demo Express backend that implements the auth endpoints used by the Expo app for development.

Important: This is intentionally a minimal, in-memory implementation for local testing. Replace the in-memory stores with a real database (Postgres/Prisma) for production.

Setup

1. Copy the example env file and fill in values:

```bash
cp .env.example .env
# edit .env and set JWT_SECRET and GOOGLE_CLIENT_ID
```

2. Install dependencies and start the server:

```bash
cd backend
npm install
npm start
```

Notes

- The server listens on PORT (default 4000).
- It exposes endpoints: `/auth/google`, `/auth/signup`, `/auth/login`, `/auth/refresh`, `/auth/logout`, `/users/me`.
- For Google sign-in, the mobile app should send Google `id_token` to `/auth/google`. The server verifies the id_token and restricts emails to the college domain (`@rishihood.edu.in`).
