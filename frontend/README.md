# Weather Forecast & Saved-Cities Air Quality Dashboard

A full-stack weather application that allows users to register, log in, save cities, and view weather forecasts and air quality information using the Open-Meteo API.

## Tech Stack
- **Frontend:** Next.js, React, Tailwind CSS
- **Backend:** Express.js, TypeScript, Zod
- **Database:** PostgreSQL with Prisma
- **Authentication:** bcrypt password hashing, JWT in httpOnly cookies
- **Testing:** Jest and Supertest

## Project Structure
```text
minor-weather/
├── backend/
│   ├── API
│   ├── Prisma schema
│   └── Tests
└── frontend/
    └── Next.js application
```

## Local Setup

### Prerequisites
- Node.js 18+
- PostgreSQL

### Backend
```bash
cd backend
npm install
```

Create `backend/.env`:
```env
DATABASE_URL="your_postgresql_connection_string"
JWT_SECRET="your_long_random_secret"
PORT=5000
```

Run:
```bash
npx prisma migrate dev
npx prisma generate
npm run dev
```

Backend runs at `http://localhost:5000`.

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:3000`.

## Features
- User registration and login
- Secure password hashing
- JWT-based authentication
- Save and manage cities
- Weather forecast for saved cities
- Air quality information
- Responsive dashboard

## API Endpoints

| Method | Route | Description |
|---|---|---|
| GET | /health | Health check |
| POST | /api/auth/register | Register |
| POST | /api/auth/login | Login |
| POST | /api/auth/logout | Logout |
| GET | /api/cities | List saved cities |
| POST | /api/cities | Add city |
| PUT | /api/cities/:id | Rename city |
| DELETE | /api/cities/:id | Delete city |
| GET | /api/weather/:id | Weather and air quality |

## Tests
```bash
cd backend
npm test
```

## Deployment
The application can be deployed using a hosted PostgreSQL database, a backend hosting service such as Render, and a frontend hosting service such as Vercel.

Configure environment variables and CORS URLs according to the deployment environment.