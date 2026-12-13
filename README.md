# Vaultix

Vaultix is a React/Vite frontend and an Express/MongoDB API.

## Deploy

### Render API

Create the web service from the repository's `render.yaml` Blueprint. It builds and starts the `server` directory and checks `/api/health`.

Set the prompted values in Render:

- `MONGO_URI`: production MongoDB connection string.
- `CLIENT_URL`: the exact deployed Vercel origin, with no trailing slash.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`: SMTP credentials for verification and password-reset emails.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: required for profile image uploads.
- `GEMINI_API_KEY`: required for AI insights.

Render generates `JWT_SECRET` from the Blueprint. Do not reuse a local or previously exposed signing secret.

### Vercel frontend

Import the same repository into Vercel and set **Root Directory** to `client`. Vercel uses the Vite build (`npm run build`) and `dist` output. `client/vercel.json` sends frontend routes to the SPA entry point.

Add this Vercel environment variable for the Production environment:

- `VITE_API_URL`: `https://<your-render-service>.onrender.com/api`

The client also accepts the Render origin without `/api` and appends the API path. Production builds fail if this variable is missing, rather than silently sending API requests to Vercel and producing misleading 404 responses.

After the Vercel domain is assigned, set Render's `CLIENT_URL` to that exact origin and redeploy the API. The browser calls the Render API directly, so the API's CORS allowlist must match that origin.

## Local development

Run `npm --prefix client ci` and `npm --prefix server ci`, copy `server/.env.example` to `server/.env`, and fill in local service credentials. Leave `VITE_API_URL` unset to use the Vite `/api` proxy to `http://localhost:5000`.

For a production build, set `VITE_API_URL` to your Render API URL first. Useful checks:

- Frontend build: `npm --prefix client run build`
- Frontend lint: `npm --prefix client run lint`
- API health: `GET /api/health`
