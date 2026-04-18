# 🚀 Deployment Guide — Campus Lost & Found Portal

This guide covers deploying the full MERN app for **free** using:
- **MongoDB Atlas** — managed cloud database (free M0 tier)
- **Render** — hosts the Express API (free tier)
- **Vercel** — hosts the React frontend (free tier)

---

## Step 1 — MongoDB Atlas (Database)

1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) and create a free account.
2. Create a new **free M0** cluster (any region).
3. Under **Database Access** → Add a database user with a username + password.
4. Under **Network Access** → Add IP Address → choose **Allow Access from Anywhere** (`0.0.0.0/0`).
5. Click **Connect** → **Drivers** → copy the connection string, e.g.:
   ```
   mongodb+srv://myuser:mypassword@cluster0.abc123.mongodb.net/campus_lnf?retryWrites=true&w=majority
   ```
6. Keep this string — you'll paste it as `MONGO_URI` below.

---

## Step 2 — Deploy Backend on Render

1. Push your code to a GitHub repository.
2. Go to [render.com](https://render.com) → **New → Web Service**.
3. Connect your GitHub repo.
4. Configure:

   | Setting | Value |
   |---|---|
   | **Root Directory** | `server` |
   | **Environment** | `Node` |
   | **Build Command** | `npm install` |
   | **Start Command** | `npm start` |

5. Under **Environment Variables**, add:

   | Key | Value |
   |---|---|
   | `MONGO_URI` | Your Atlas connection string |
   | `JWT_SECRET` | A long random string (use `openssl rand -hex 32`) |
   | `NODE_ENV` | `production` |
   | `CLIENT_ORIGIN` | Your Vercel frontend URL (add after Step 3) |

6. Click **Deploy**. Note your Render URL, e.g.: `https://campus-lnf-api.onrender.com`

---

## Step 3 — Deploy Frontend on Vercel

1. In `client/src/services/api.js`, update the `baseURL` to point to your Render URL:

   ```js
   // Before (development):
   const api = axios.create({ baseURL: '/api' });

   // After (production — point to your Render API):
   const api = axios.create({
     baseURL: process.env.REACT_APP_API_URL || '/api',
   });
   ```

2. Create `client/.env.production`:
   ```
   REACT_APP_API_URL=https://campus-lnf-api.onrender.com/api
   ```

3. Go to [vercel.com](https://vercel.com) → **Add New Project** → Import your GitHub repo.
4. Configure:

   | Setting | Value |
   |---|---|
   | **Root Directory** | `client` |
   | **Framework Preset** | Create React App |
   | **Build Command** | `npm run build` |
   | **Output Directory** | `build` |

5. Under **Environment Variables**, add:
   ```
   REACT_APP_API_URL = https://campus-lnf-api.onrender.com/api
   ```

6. Click **Deploy**. Note your Vercel URL, e.g.: `https://campus-lnf.vercel.app`

---

## Step 4 — Update CORS on Render

Go back to Render → your service → **Environment** → update:
```
CLIENT_ORIGIN = https://campus-lnf.vercel.app
```

Trigger a redeploy (or it auto-deploys on env var change).

---

## Step 5 — Seed Production Data (Optional)

```bash
# Locally, point to Atlas and seed
cd server
MONGO_URI="mongodb+srv://..." node seed.js
```

---

## Alternative: Single-Server Deployment (Render only)

Serve the React build from Express — no Vercel needed:

```bash
# Build React
cd client && npm run build

# In server.js (already included), the production block serves build/:
# app.use(express.static(path.join(__dirname, '../client/build')));
# app.get('*', (req, res) => res.sendFile(...index.html));
```

On Render, change root directory to the **project root** (not `server`) and:

| Setting | Value |
|---|---|
| **Build Command** | `npm install && cd server && npm install && cd ../client && npm install && npm run build` |
| **Start Command** | `cd server && npm start` |

---

## Uploaded Images in Production

Multer stores images on the local filesystem. On Render's free tier, the filesystem resets on each deploy.

**For persistent uploads**, use one of:
- **Cloudinary** (free tier, 25GB) — recommended
- **AWS S3**
- **Backblaze B2**

Quick Cloudinary integration steps:
1. `npm install cloudinary multer-storage-cloudinary` in `server/`
2. Replace `uploadMiddleware.js` storage with `CloudinaryStorage`
3. Store the returned `secure_url` instead of a local path

---

## Health Check

Once deployed, verify:
```
GET https://campus-lnf-api.onrender.com/api/health
→ { "status": "OK", "env": "production" }
```
