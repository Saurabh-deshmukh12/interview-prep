# Deployment Guide

## Architecture

```
Frontend (Next.js)  →  Vercel        (free)
Backend (Express)   →  Railway       (free tier)
Database (Postgres) →  Railway       (free tier, bundled with backend)
```

---

## Part 1 — Deploy Backend to Railway

### 1. Create a Railway account
Go to https://railway.app and sign up with GitHub.

### 2. Push your backend code to GitHub

If you haven't already, create a GitHub repo and push:

```bash
cd interview-prep

# Initialize git at the root
git init
git add .
git commit -m "Initial commit"

# Create a new repo on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/interview-prep.git
git branch -M main
git push -u origin main
```

### 3. Create a new Railway project

1. Go to https://railway.app/new
2. Click **"Deploy from GitHub repo"**
3. Select your repository
4. When asked for the root directory, set it to: `interview-prep/backend`
5. Railway will auto-detect Node.js

### 4. Add a PostgreSQL database

1. In your Railway project dashboard, click **"+ New"**
2. Select **"Database" → "Add PostgreSQL"**
3. Railway automatically sets `DATABASE_URL` in your backend service — no manual copy needed

### 5. Set environment variables in Railway

In your backend service → **Variables** tab, add:

| Variable | Value |
|----------|-------|
| `JWT_SECRET` | `a-long-random-string-at-least-32-chars` |
| `NODE_ENV` | `production` |
| `ALLOWED_ORIGINS` | `https://your-app.vercel.app` *(add after Vercel deploy)* |

> `DATABASE_URL` and `PORT` are set automatically by Railway — do NOT add them manually.

### 6. Run database migrations

In Railway dashboard → your backend service → **"New Deployment"** or use the Railway CLI:

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Link to your project
railway link

# Run migrations
railway run npx prisma migrate deploy

# (Optional) Seed sample data
railway run node prisma/seed.js
```

### 7. Get your backend URL

In Railway dashboard → your backend service → **Settings** → **Domains**
Click **"Generate Domain"** — you'll get something like:
`https://interview-prep-backend-production.up.railway.app`

Test it: open `https://your-backend.railway.app/api/health` in your browser.
You should see: `{"status":"OK","message":"Interview Prep API is running"}`

---

## Part 2 — Deploy Frontend to Vercel

### 1. Create a Vercel account
Go to https://vercel.com and sign up with GitHub.

### 2. Import your project

1. Go to https://vercel.com/new
2. Click **"Import Git Repository"**
3. Select your GitHub repo
4. **Important:** Set the **Root Directory** to `interview-prep/frontend`
5. Framework will be auto-detected as **Next.js**

### 3. Set environment variables in Vercel

In the import screen (or later in Project Settings → Environment Variables):

| Variable | Value |
|----------|-------|
| `NEXT_PUBLIC_API_URL` | `https://your-backend.railway.app/api` |

Replace `your-backend.railway.app` with your actual Railway domain from Part 1 Step 7.

### 4. Deploy

Click **"Deploy"**. Vercel will:
- Install dependencies
- Run `npm run build`
- Deploy to a URL like `https://interview-prep-xyz.vercel.app`

### 5. Update CORS on Railway

Now that you have your Vercel URL, go back to Railway → backend service → Variables:

Update `ALLOWED_ORIGINS`:
```
https://interview-prep-xyz.vercel.app
```

If you have a custom domain, add it too (comma-separated):
```
https://interview-prep-xyz.vercel.app,https://yourdomain.com
```

Redeploy the backend for the change to take effect.

---

## Part 3 — Custom Domain (Optional)

### Vercel custom domain
1. Vercel dashboard → your project → **Settings → Domains**
2. Add your domain and follow DNS instructions

### Railway custom domain
1. Railway dashboard → your service → **Settings → Domains**
2. Add custom domain and configure DNS

---

## Environment Variables Summary

### Backend (Railway)
```
DATABASE_URL        = (auto-set by Railway PostgreSQL)
PORT                = (auto-set by Railway)
JWT_SECRET          = your-secret-key-min-32-chars
NODE_ENV            = production
ALLOWED_ORIGINS     = https://your-app.vercel.app
```

### Frontend (Vercel)
```
NEXT_PUBLIC_API_URL = https://your-backend.railway.app/api
```

---

## Troubleshooting

### Backend not starting
- Check Railway logs: dashboard → service → **Deployments** → click latest → **View Logs**
- Common issue: `DATABASE_URL` not set — make sure PostgreSQL service is linked
- Check `npm start` runs `node server.js`

### Frontend can't reach backend
- Check `NEXT_PUBLIC_API_URL` is set correctly in Vercel (no trailing slash)
- Check `ALLOWED_ORIGINS` in Railway includes your exact Vercel URL
- Open browser DevTools → Network tab to see the actual request URL

### Prisma errors on Railway
```bash
# Re-run migrations
railway run npx prisma migrate deploy

# Regenerate client
railway run npx prisma generate
```

### Build fails on Vercel
- Check build logs in Vercel dashboard → Deployments → click failed deploy
- Most common: missing environment variable `NEXT_PUBLIC_API_URL`

---

## Redeployment

### Backend changes
Push to GitHub → Railway auto-deploys (if auto-deploy is enabled)
Or manually: Railway dashboard → **"Deploy"** button

### Frontend changes  
Push to GitHub → Vercel auto-deploys on every push to `main`

### Database schema changes
```bash
# After updating prisma/schema.prisma
railway run npx prisma migrate deploy
```

---

## Free Tier Limits

| Service | Free Tier |
|---------|-----------|
| Vercel | Unlimited deploys, 100GB bandwidth/month |
| Railway | $5 free credit/month (~500 hours of runtime) |
| Railway PostgreSQL | 1GB storage on free tier |

> Railway's free tier is enough for development and small production apps.
> For higher traffic, upgrade to Railway's Hobby plan ($5/month).
