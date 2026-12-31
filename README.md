# Weather Forecast & Saved-Cities Air Quality Dashboard

Full-stack web app: users register/login, save cities, and view weather forecast and air quality (data from Open-Meteo).

## Tech Stack
- Frontend: Next.js, React, Tailwind CSS
- Backend: Express.js, TypeScript, Zod validation
- Database: PostgreSQL with Prisma
- Auth: bcrypt password hashing, JWT in httpOnly cookie
- Tests: Jest + Supertest

## Project Structure
```
minor-weather/
├── backend/    (API, Prisma schema, tests, Postman collection, ER diagram)
└── frontend/   (Next.js app)
```

## Local Setup

### 1. Prerequisites
Node.js 18+, PostgreSQL. Create an empty database named `weather_db`.

### 2. Backend
```bash
cd backend
npm install
```
Create `backend/.env` (see `.env.example`):
```
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/weather_db"
JWT_SECRET="your_long_random_secret"
PORT=5000
```
Create tables and the Prisma client:
```bash
npx prisma migrate dev
npx prisma generate
```
Start the API:
```bash
npm run dev
```
API runs on http://localhost:5000 (health check: `/health`).

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
App runs on http://localhost:3000.

## Database Seeding
No seed data is required. Register a user from the UI (or `POST /api/auth/register`), then add cities by name from the dashboard.

## API Endpoints
| Method | Route | Auth | Description |
|---|---|---|---|
| GET | /health | No | Health check |
| POST | /api/auth/register | No | Register (email, password min 6) |
| POST | /api/auth/login | No | Login, sets httpOnly `token` cookie |
| POST | /api/auth/logout | No | Clears cookie |
| GET | /api/cities | Yes | List saved cities |
| POST | /api/cities | Yes | Add city (name, latitude, longitude) |
| PUT | /api/cities/:id | Yes | Rename city |
| DELETE | /api/cities/:id | Yes | Delete city |
| GET | /api/weather/:id | Yes | Weather + air quality for a saved city |

Import `backend/postman_collection.json` into Postman to try all endpoints.

## Tests
```bash
cd backend
npm test
```

## Deployment
1. Create a hosted PostgreSQL database and copy its connection string.
2. Deploy `backend` (e.g. Render or Railway). Set environment variables `DATABASE_URL`, `JWT_SECRET`, `NODE_ENV=production`, `PORT`. Build command: `npm install && npx prisma generate && npm run build`. Start command: `npx prisma migrate deploy && npm start`.
3. Deploy `frontend` (e.g. Vercel). Set the API base URL to the deployed backend URL.
4. In the backend, set the CORS origin to the deployed frontend URL.
5. Note: cookies across different domains require `sameSite: "none"` and `secure: true` in production.