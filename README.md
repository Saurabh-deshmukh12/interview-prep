# Interview Preparation & Practice Platform

A full-stack platform for interview preparation with practice questions, mock interviews, and shared experiences.

## Tech Stack

- **Frontend**: Next.js 14 (JavaScript) + Tailwind CSS + Monaco Editor
- **Backend**: Node.js + Express (REST API)
- **Database**: PostgreSQL + Prisma ORM
- **Auth**: JWT with role-based access control (USER / ADMIN)

---

## Prerequisites

- Node.js 18+
- PostgreSQL running locally (or a connection string)

---

## Setup

### 1. Database

Create a PostgreSQL database:

```sql
CREATE DATABASE interview_prep;
```

### 2. Backend

```bash
cd backend

# Install dependencies
npm install

# Configure environment
# Edit .env and set your DATABASE_URL and JWT_SECRET
# DATABASE_URL="postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/interview_prep"

# Run migrations
npx prisma migrate dev --name init

# Seed sample data (optional but recommended)
npm run db:seed

# Start development server
npm run dev
```

Backend runs on **http://localhost:5000**

### 3. Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend runs on **http://localhost:3000**

---

## Default Credentials (after seeding)

| Role  | Email                       | Password  |
|-------|-----------------------------|-----------|
| Admin | admin@interviewprep.com     | admin123  |
| User  | user@interviewprep.com      | user123   |

---

## API Endpoints

### Auth
- `POST /api/auth/register` — Register
- `POST /api/auth/login` — Login

### Questions
- `GET /api/questions` — List (filter: topic, difficulty, tags)
- `GET /api/questions/:id` — Single question
- `POST /api/questions` — Create (admin)
- `PUT /api/questions/:id` — Update (admin)
- `DELETE /api/questions/:id` — Delete (admin)

### Practice
- `GET /api/practice/:topic` — Questions by topic
- `POST /api/practice/progress` — Save progress
- `GET /api/practice/progress/:userId` — Get user progress

### Mock Interview
- `POST /api/mock/start` — Start session
- `POST /api/mock/submit` — Submit answers
- `GET /api/mock/sessions/:userId` — User's sessions
- `GET /api/mock/session/:sessionId/details` — Session details

### Experiences
- `GET /api/experiences` — List all
- `GET /api/experiences/:id` — Single
- `POST /api/experiences` — Submit own
- `POST /api/experiences/admin` — Admin submits for user
- `PUT /api/experiences/:id` — Edit (owner/admin)
- `DELETE /api/experiences/:id` — Delete (owner/admin)

### Admin
- `GET /api/admin/users` — All users
- `PATCH /api/admin/users/:id/deactivate` — Deactivate user

---

## Project Structure

```
interview-prep/
├── backend/
│   ├── controllers/       # Route handlers
│   ├── routes/            # Express routers
│   ├── middlewares/       # Auth & admin guards
│   ├── prisma/
│   │   ├── schema.prisma  # Database schema
│   │   └── seed.js        # Sample data
│   ├── utils/             # JWT helper
│   ├── server.js          # Express app entry
│   └── .env               # Environment variables
└── frontend/
    ├── pages/             # Next.js pages
    │   ├── admin/         # Admin panel pages
    │   ├── experiences/   # Experience pages
    │   └── practice/      # Practice by topic
    ├── components/        # Reusable UI components
    ├── context/           # AuthContext
    ├── utils/             # Axios instance
    └── styles/            # Tailwind globals
```
