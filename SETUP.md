# Setup Guide

Follow these steps to get the Interview Prep Platform running locally.

---

## Prerequisites

1. **Node.js 18+** — [Download](https://nodejs.org/)
2. **PostgreSQL** — [Download](https://www.postgresql.org/download/)
   - Make sure PostgreSQL is running
   - Note your username and password

---

## Step 1: Clone and Navigate

```bash
cd interview-prep
```

---

## Step 2: Setup PostgreSQL Database

### Option A: Using psql command line

```bash
psql -U postgres
```

Then in the PostgreSQL prompt:

```sql
CREATE DATABASE interview_prep;
\q
```

### Option B: Using a GUI tool

Use pgAdmin, DBeaver, or any PostgreSQL client to create a database named `interview_prep`.

---

## Step 3: Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment variables
# Edit the .env file and update DATABASE_URL with your credentials
# Example: DATABASE_URL="postgresql://postgres:yourpassword@localhost:5432/interview_prep"

# Generate Prisma Client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# Seed sample data (creates admin user, sample questions, and experiences)
npm run db:seed
```

**Expected output from seed:**
```
Users created: admin@interviewprep.com user@interviewprep.com
Created 16 questions
Sample experiences created

✅ Seed complete!
Admin: admin@interviewprep.com / admin123
User:  user@interviewprep.com / user123
```

### Start Backend Server

```bash
npm run dev
```

Backend should now be running on **http://localhost:5000**

Test it: Open http://localhost:5000/api/health in your browser. You should see:
```json
{"status":"OK","message":"Interview Prep API is running"}
```

---

## Step 4: Frontend Setup

Open a **new terminal window** (keep backend running).

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend should now be running on **http://localhost:3000**

---

## Step 5: Access the Application

Open your browser and go to **http://localhost:3000**

### Login Credentials (from seed data)

| Role  | Email                       | Password  |
|-------|-----------------------------|-----------|
| Admin | admin@interviewprep.com     | admin123  |
| User  | user@interviewprep.com      | user123   |

---

## Features to Test

### As a User:
1. **Dashboard** — View stats and quick links
2. **Browse Questions** — Filter by topic, difficulty, tags
3. **Practice Mode** — Select a topic (e.g., DSA) and practice questions
4. **Mock Interview** — Start a timed mock session with multiple topics
5. **Experiences** — Browse and add interview experiences

### As an Admin:
1. **Admin Panel → Questions** — Add, edit, delete questions
2. **Admin Panel → Users** — View all users, deactivate accounts
3. **Admin Panel → Experiences** — Edit or delete any experience
4. **Submit Experience on Behalf** — When adding an experience, select a user

---

## Troubleshooting

### Backend won't start
- Check PostgreSQL is running: `psql -U postgres -c "SELECT version();"`
- Verify DATABASE_URL in `.env` is correct
- Check port 5000 is not in use: `lsof -i :5000` (macOS/Linux)

### Frontend won't start
- Check port 3000 is not in use
- Verify backend is running on port 5000
- Check `.env.local` has correct API URL

### Database migration errors
```bash
# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# Then re-seed
npm run db:seed
```

### "Cannot find module" errors
```bash
# Backend
cd backend && npm install

# Frontend
cd frontend && npm install
```

---

## Optional: Prisma Studio

View and edit database records with a GUI:

```bash
cd backend
npx prisma studio
```

Opens at **http://localhost:5555**

---

## Production Deployment Notes

1. **Environment Variables**
   - Set strong JWT_SECRET
   - Use production DATABASE_URL
   - Set NODE_ENV=production

2. **Database**
   - Run migrations: `npx prisma migrate deploy`
   - Don't run seed in production

3. **Frontend**
   - Build: `npm run build`
   - Start: `npm start`
   - Set NEXT_PUBLIC_API_URL to your backend URL

4. **Security**
   - Enable HTTPS
   - Set up rate limiting
   - Configure CORS properly
   - Use environment-specific secrets

---

## Tech Stack Summary

- **Frontend**: Next.js 14 (Pages Router), React, Tailwind CSS, Monaco Editor
- **Backend**: Node.js, Express, Prisma ORM
- **Database**: PostgreSQL
- **Auth**: JWT with bcrypt password hashing
- **Code Editor**: Monaco Editor (VS Code's editor)

---

## Project Structure

```
interview-prep/
├── backend/
│   ├── controllers/          # Business logic
│   ├── routes/               # API endpoints
│   ├── middlewares/          # Auth & admin guards
│   ├── prisma/
│   │   ├── schema.prisma     # Database schema
│   │   └── seed.js           # Sample data
│   ├── utils/                # JWT helper
│   ├── server.js             # Express app
│   └── .env                  # Environment config
│
└── frontend/
    ├── pages/                # Next.js pages
    │   ├── admin/            # Admin panel
    │   ├── experiences/      # Interview experiences
    │   ├── practice/         # Practice by topic
    │   ├── _app.js           # App wrapper
    │   ├── index.js          # Landing page
    │   ├── login.js
    │   ├── register.js
    │   ├── dashboard.js
    │   ├── questions.js
    │   └── mock-interview.js
    ├── components/           # Reusable UI
    ├── context/              # Auth context
    ├── utils/                # API client
    └── styles/               # Tailwind CSS
```

---

## Need Help?

- Check the main README.md for API documentation
- Review the code comments in controllers and pages
- Inspect browser console and terminal logs for errors
