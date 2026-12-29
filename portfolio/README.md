# Sunaina N. | Premium Portfolio

A premium responsive HTML/CSS/JavaScript portfolio with Node.js, Express, MongoDB and Mongoose APIs.

## Structure

```text
portfolio/
  frontend/
    index.html
    style.css
    script.js
    assets/
      Sunaina-N-Resume.html
      favicon.svg
      og-image.svg
  backend/
    server.js
    routes/contact.js
    models/ContactMessage.js
    models/Project.js
    models/AdminAccount.js
    middleware/validateContact.js
    middleware/authenticateAdmin.js
    routes/contact.js
    routes/projects.js
    routes/admin.js
    create-admin.js
    .env.example
    package.json
  profile.html
```

`profile.html` is the original portfolio and is preserved.

## Install

Requirements: Node.js 18+ and MongoDB (local or MongoDB Atlas).

```powershell
cd C:\Users\hp\Desktop\portfolio\backend
npm install
Copy-Item .env.example .env
```

Edit `backend/.env` and set `MONGODB_URI`. Never commit `.env`.

Set a strong, random `JWT_SECRET` of at least 32 characters and secure `ADMIN_EMAIL`/`ADMIN_PASSWORD` values. Then create or update the private admin account:

```powershell
npm run create-admin
```

For local MongoDB, use:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/sunaina_portfolio
FRONTEND_ORIGIN=http://localhost:5500
NODE_ENV=development
```

For MongoDB Atlas, use a MongoDB Atlas connection string in `MONGODB_URI`; restrict database access and keep the credentials only in `.env`.

## Run

Start MongoDB, then:

```powershell
cd C:\Users\hp\Desktop\portfolio\backend
npm start
```

Serve the frontend with VS Code Live Server, or:

```powershell
cd C:\Users\hp\Desktop\portfolio\frontend
python -m http.server 5500
```

Open `http://localhost:5500`. The frontend sends contact submissions to `http://localhost:5000/api/contact`.

If deployed, set `FRONTEND_ORIGIN` to the exact deployed frontend origin and update `apiBase` in `frontend/script.js` to the deployed API origin.

## API

- `GET /api/health`
- `POST /api/contact`
- `GET /api/projects`
- `POST /api/projects` (admin bearer token required)
- `DELETE /api/projects/:id` (admin bearer token required)
- `POST /api/admin/login`
- `GET /api/admin/messages` (admin bearer token required)
- `DELETE /api/admin/messages/:id` (admin bearer token required)
- `GET /api/content/skills`
- `POST/PUT/DELETE /api/content/skills/:id` (admin bearer token required)
- `GET /api/content/achievements`
- `POST/PUT/DELETE /api/content/achievements/:id` (admin bearer token required)
- `POST /api/ai` (demo fallback when no provider environment variables are configured)

Admin login example:

```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/admin/login" -Method Post -ContentType "application/json" -Body '{"email":"admin@example.com","password":"replace-with-a-long-unique-password"}'
```

Use the returned token as `Authorization: Bearer <token>` for private message and project administration. Private messages and admin credentials are never served by public frontend code or public API routes.

Example:

```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/contact" -Method Post -ContentType "application/json" -Body '{"name":"Test User","email":"test@example.com","subject":"Portfolio","message":"This is a test message."}'
```

The API validates input, applies rate limiting, stores the message in MongoDB, and returns success or error JSON. The frontend has loading, success and error states.

## Test the complete application

Run these checks in separate PowerShell terminals.

Terminal 1 — MongoDB:

```powershell
mongod
```

If MongoDB is installed as a Windows service, start it instead:

```powershell
Start-Service MongoDB
```

Terminal 2 — API:

```powershell
cd C:\Users\hp\Desktop\portfolio\backend
npm install
npm start
```

Terminal 3 — Frontend:

```powershell
cd C:\Users\hp\Desktop\portfolio\frontend
python -m http.server 5500
```

Open `http://localhost:5500`. Verify:

1. `http://localhost:5000/api/health` reports `"database":"connected"`.
2. The theme toggle, mobile menu, project search/filter controls and back-to-top button work.
3. The AI assistant answers project, education and career questions.
4. The contact form submits successfully and appears in the private admin dashboard.
5. Login at `http://localhost:5500/admin.html`, then create, edit and delete a project, skill or achievement.

## Advanced portfolio features

The recruiter tools include:

- A keyword-based AI/ML internship resume analyzer for PDF, DOCX and TXT uploads, with a 2 MB limit.
- Automatic project explanations and architecture workflows.
- An interactive technical skills dashboard.
- Project screenshots and links to the public GitHub profile.
- Recruiter mode with resume download and internship contact actions.

Resume uploads are processed in memory and are not saved to disk or MongoDB. The analyzer's match score is a
screening aid based on keyword presence; it does not measure actual proficiency or replace recruiter review.

## AI assistant

No AI key is required for the demo assistant. To enable a live OpenAI-compatible endpoint, set `AI_API_URL`, `AI_API_KEY`, and optionally `AI_MODEL` in `backend/.env`. The key remains server-side and is never returned to or bundled with frontend code.

## Private admin dashboard

Open `frontend/admin.html` through the frontend server. Log in using the account created with `npm run create-admin`. The dashboard is private and is not linked publicly. JWTs are stored in session storage and expire after two hours.

The dashboard can view/delete contact messages and create/edit/delete projects, skills and achievements. All mutation routes require a valid admin bearer token.

## Deployment

### Frontend

Deploy the `frontend/` directory as a static site on Netlify or Vercel. Set the frontend production API origin in `frontend/script.js` and `frontend/admin.js` if the API is on a different domain. Neither file should contain secrets.

### Backend

Deploy `backend/` to Render or another Node.js provider:

- Build command: `npm install`
- Start command: `npm start`
- Node: 18 or newer
- Set `PORT` if required by the provider
- Set `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_ORIGIN`, and optional AI variables

### MongoDB Atlas

Create an Atlas cluster and database user, allow the hosting provider's network access, and use the Atlas connection string in `MONGODB_URI`. Never commit credentials.

### Custom domain

Add the frontend and API domains in your frontend host and backend provider, update DNS records provided by those hosts, and set `FRONTEND_ORIGIN` to the exact HTTPS frontend origin. Wait for DNS propagation and HTTPS certificate provisioning.

### Production build

The frontend is plain HTML/CSS/JavaScript and does not require a package build. The backend does not require compilation:

```powershell
cd backend
npm install --omit=dev
npm start
```

### Troubleshooting

- CORS errors: ensure `FRONTEND_ORIGIN` exactly matches the frontend origin, including `https://`.
- MongoDB connection failure: verify Atlas credentials, IP/network access and `MONGODB_URI`.
- Login failure: run `npm run create-admin` with valid environment values and check `JWT_SECRET`.
- AI unavailable: verify `AI_API_URL`, `AI_API_KEY` and provider model; otherwise demo mode remains available.
- Contact submissions fail: verify the frontend API origin, backend health endpoint and MongoDB connection.
