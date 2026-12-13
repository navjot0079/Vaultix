# Vaultix

**Vaultix is a personal finance dashboard for tracking spending and income, planning budgets and savings goals, and getting AI-assisted insights into your finances.**

## Features

- Secure account registration, login, email verification, and password recovery
- Expense and income tracking with categories, filters, and pagination
- Dashboard summaries, charts, and transaction calendar
- Monthly budgets and savings goals
- AI-powered financial insights and question-and-answer
- Profile, currency, notification, and theme settings

## Tech stack

- **Frontend:** React, Vite, Redux Toolkit, Tailwind CSS, Recharts
- **Backend:** Node.js, Express, MongoDB, Mongoose
- **Integrations:** Gemini AI, Cloudinary, SMTP email

## Project structure

```text
client/   React application
server/   Express API
render.yaml
```

## Run locally

### Requirements

- Node.js 20.19+ (or 22.12+)
- MongoDB connection string
- SMTP credentials for verification and password-reset emails
- Cloudinary and Gemini credentials for image uploads and AI insights

### Setup

1. Install dependencies:

   ```sh
   npm ci --prefix server
   npm ci --prefix client
   ```

2. Copy `server/.env.example` to `server/.env` and set your local MongoDB connection and service credentials. Never commit `.env` files.

3. Start the API and frontend in separate terminals:

   ```sh
   npm --prefix server run dev
   ```

   ```sh
   npm --prefix client run dev
   ```

The frontend runs on `http://localhost:5173` and the API on `http://localhost:5000`. In local development, Vite proxies `/api` requests to the API. Check API availability at `http://localhost:5000/api/health`.

## Deploy

### Render API

Create a Render Blueprint from `render.yaml`. It configures the API service to build from `server`, start with `npm start`, and use `/api/health` as its health check.

Provide these values in Render when prompted:

| Variable | Purpose |
| --- | --- |
| `MONGO_URI` | Production MongoDB connection string |
| `CLIENT_URL` | Comma-separated, exact Vercel origins (no trailing slash) allowed by CORS |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Email verification and password recovery |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Profile image uploads |
| `GEMINI_API_KEY` | AI insights |

Render generates `JWT_SECRET` from the Blueprint. Do not reuse local secrets or secrets that may have been exposed. Set `CLIENT_URL` to your Vercel production domain; add preview domains only if you need to use those deployments.

### Vercel frontend

1. Import the repository into Vercel and set **Root Directory** to `client`.
2. Set `VITE_API_URL` in the Vercel project’s Production environment to your Render API URL, for example:

   ```text
   https://<your-render-service>.onrender.com/api
   ```

   The client also accepts the Render origin without `/api` and appends the API path. Production builds fail if `VITE_API_URL` is missing.

3. Deploy the frontend, then add its exact origin to Render’s comma-separated `CLIENT_URL` value and redeploy the API.

`client/vercel.json` configures the single-page-app route fallback. The frontend calls the Render API directly, so every Vercel origin used in a browser must be allowed by the API’s CORS configuration.

## Useful commands

| Command | Description |
| --- | --- |
| `npm --prefix client run dev` | Start the Vite development server |
| `npm --prefix client run build` | Create the frontend production build; requires `VITE_API_URL` |
| `npm --prefix client run lint` | Run ESLint |
| `npm --prefix server run dev` | Start the API with Nodemon |
| `npm --prefix server start` | Start the API |

## Configuration and security

- Keep credentials in environment variables; never commit `server/.env`.
- `server/.env.example` contains placeholders for local setup.
- `VITE_API_URL` is a public frontend setting, not a place for secrets.
- Use production credentials and restrict CORS to the Vercel origins you control.
