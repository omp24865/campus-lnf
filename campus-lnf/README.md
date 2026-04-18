# 🎓 Campus Lost & Found Portal

A full-stack MERN web application where students can report and recover lost items on campus. Features JWT authentication, image upload, smart auto-match suggestions, and a clean responsive UI with dark mode.

---

## ✨ Features

| Feature | Details |
|---|---|
| **Authentication** | JWT + bcrypt — register, login, protected routes |
| **Post Items** | Rich form with image drag-and-drop, category, location, date |
| **Browse & Search** | Keyword search, category & location filters |
| **Auto-Match** | Automatically suggests opposite-category items by keyword |
| **Dashboard** | Manage your posts — delete or mark as claimed |
| **Contact** | Mailto link pre-filled with item context |
| **Dark Mode** | Toggle with preference saved to localStorage |
| **Responsive** | Mobile + desktop layouts |

---

## 🧱 Tech Stack

- **Frontend**: React 18, React Router v6, Axios
- **Backend**: Node.js, Express.js
- **Database**: MongoDB + Mongoose
- **Auth**: JWT + bcryptjs
- **Upload**: Multer (local storage)

---

## 📁 Project Structure

```
campus-lnf/
├── server/                     # Express API
│   ├── config/
│   │   └── db.js               # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js   # Register / Login / Me
│   │   └── itemController.js   # CRUD + auto-match
│   ├── middleware/
│   │   ├── authMiddleware.js   # JWT protect()
│   │   ├── errorMiddleware.js  # Centralized error handler
│   │   └── uploadMiddleware.js # Multer config
│   ├── models/
│   │   ├── User.js
│   │   └── Item.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── itemRoutes.js
│   ├── uploads/                # Uploaded images (git-ignored)
│   ├── .env.example
│   └── server.js
│
└── client/                     # React SPA
    └── src/
        ├── context/
        │   └── AuthContext.js  # Global auth state
        ├── services/
        │   └── api.js          # Axios instance
        ├── components/
        │   ├── Navbar.js
        │   ├── ItemCard.js
        │   ├── MatchedItems.js
        │   └── Spinner.js
        ├── pages/
        │   ├── Home.js
        │   ├── Login.js
        │   ├── Register.js
        │   ├── PostItem.js
        │   ├── ItemDetail.js
        │   └── Dashboard.js
        ├── App.js
        ├── index.js
        └── index.css
```

---

## 🚀 Setup & Installation

### Prerequisites
- **Node.js** v16+ — [nodejs.org](https://nodejs.org)
- **MongoDB** — either local or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (free tier)
- **npm** or **yarn**

---

### 1. Clone / Download the project

```bash
# If cloning from git
git clone https://github.com/yourname/campus-lnf.git
cd campus-lnf
```

---

### 2. Backend Setup

```bash
cd server
npm install
```

Create your `.env` file:

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/campus_lnf
JWT_SECRET=replace_with_a_long_random_secret_string
NODE_ENV=development
```

> **MongoDB Atlas**: Replace `MONGO_URI` with your Atlas connection string:
> `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/campus_lnf`

Start the backend server:

```bash
# Development (auto-restart on save)
npm run dev

# Production
npm start
```

Server runs at: **http://localhost:5000**

---

### 3. Frontend Setup

```bash
cd ../client
npm install
npm start
```

React app runs at: **http://localhost:3000**

> The `"proxy": "http://localhost:5000"` in `client/package.json` forwards all `/api` requests to the Express server — no CORS issues in development.

---

### 4. Running Both Together (recommended)

Open **two terminal windows**:

```bash
# Terminal 1 — Backend
cd server && npm run dev

# Terminal 2 — Frontend
cd client && npm start
```

---

## 📡 API Reference

### Auth

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create new account |
| POST | `/api/auth/login` | Public | Login & receive JWT |
| GET | `/api/auth/me` | Private | Get current user |

### Items

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/items` | Public | Get all items (with filters) |
| POST | `/api/items` | Private | Create item (multipart/form-data) |
| GET | `/api/items/my` | Private | Get logged-in user's items |
| GET | `/api/items/match/:keyword` | Public | Auto-match by keyword |
| GET | `/api/items/:id` | Public | Get single item |
| DELETE | `/api/items/:id` | Private (owner) | Delete item |
| PUT | `/api/items/:id/status` | Private (owner) | Toggle open/claimed |

### Query Parameters for GET /api/items

```
/api/items?category=lost&location=Library&search=wallet
```

---

## 🤖 Auto-Match Algorithm

When viewing an item:

1. Extract the first meaningful keyword from the item's title (skip stop-words)
2. Search for items in the **opposite** category (lost ↔ found)
3. Match on title **or** description using case-insensitive regex
4. Boost results from same location (sorted first)
5. Return up to **5** matches

---

## 🌐 Environment Variables

| Variable | Description | Example |
|---|---|---|
| `PORT` | Express server port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/campus_lnf` |
| `JWT_SECRET` | Secret key for JWT signing | `a_long_random_string_here` |
| `NODE_ENV` | Environment | `development` or `production` |

---

## 🗂️ `.gitignore` (add to root)

```
node_modules/
.env
server/uploads/
client/build/
```

---

## 🏗️ Production Build

```bash
# Build React app
cd client && npm run build

# Serve built files from Express (add to server.js):
# app.use(express.static(path.join(__dirname, '../client/build')));
# app.get('*', (req, res) => res.sendFile(path.join(__dirname, '../client/build/index.html')));
```

---

## 🧪 Testing the API with curl

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@campus.edu","password":"123456"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@campus.edu","password":"123456"}'

# Get all items
curl http://localhost:5000/api/items

# Search lost items
curl "http://localhost:5000/api/items?category=lost&search=wallet"

# Auto-match
curl "http://localhost:5000/api/items/match/wallet?category=lost"
```

---

## 📝 Notes

- Uploaded images are stored in `server/uploads/` and served statically at `/uploads/filename.jpg`
- JWT tokens expire after **7 days**
- Image uploads are limited to **5MB** and must be image files (jpg, png, gif, webp)
- The app uses `"proxy"` in the React `package.json` — this only works in development. For production, configure CORS on Express and remove the proxy.
