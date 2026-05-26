# Bug Tracker Web App

A production-ready, full-stack bug tracking web application built with **React**, **Express**, and **MongoDB**. The app features a comprehensive analytics dashboard, real-time filters, robust validation, and full history tracking for bug status transitions.

---

## 🏗️ Architecture & Project Structure

The project is structured as a monorepo containing a `client` (frontend) and a `server` (backend):

```text
bug_tracker/
├── PLAN.md                 # Detailed implementation details
├── README.md               # Production & setup guide (this file)
├── package.json            # Root configuration and shared scripts
├── .env.example            # Environment variables template
├── client/                 # Frontend React application (Vite)
│   ├── src/
│   │   ├── api/            # API client layers (http, bugs, analytics)
│   │   ├── components/     # Reusable UI components & layouts (AppShell, BugTable, etc.)
│   │   ├── pages/          # View routing pages
│   │   ├── lib/            # Utilities, formatting, & validations
│   │   └── styles/         # CSS styles
│   └── package.json
└── server/                 # Backend Node.js / Express API
    ├── src/
    │   ├── config/         # DB & environment loader configuration
    │   ├── controllers/    # Route controllers
    │   ├── middlewares/    # Error handler, validateRequest, notFound
    │   ├── models/         # Mongoose models (Bug, ProgressTransition)
    │   ├── routes/         # Express API routers
    │   └── services/       # Core business logic layer
    └── package.json
```

---

## 🛠️ Tech Stack & Key Features

### Frontend (Client)
- **Vite + React (JavaScript)**: Ultra-fast builds and reactive UI updates.
- **Tailwind CSS**: Modern, utility-first design.
- **Analytics Dashboard**: Severity & progress distributions, historical trends, throughput metrics, and average developer cycle time (from `In Development` to `Live`).
- **Advanced Dynamic Filtering**: Multi-select filters by severity, progress stage, date ranges, and reporter names.
- **Progress Tracking & Timeline**: Visual activity feed mapping out status history.

### Backend (Server)
- **Node.js + Express**: Scalable, modular API routing using a service-oriented architecture.
- **Mongoose + MongoDB**: Strongly-typed schema modeling with indexes configured for optimized lookup and search.
- **State History Tracking**: Triggers write updates to a `ProgressTransition` history collection whenever a bug's progress status is updated.
- **Robust Schema Validation**: Zero database write side-effects by checking parameters with validation middlewares.

---

## ⚙️ Local Development Setup

### 1. Prerequisites
- **Node.js** v20+
- **MongoDB** (Local instance or MongoDB Atlas connection string)

### 2. Local Environment Variables
Create a `.env` file in the root directory (you can copy the template from `.env.example`):
```bash
# General
NODE_ENV=development
PORT=4000

# Backend Configuration
MONGODB_URI=mongodb://127.0.0.1:27017/bug_tracker
CORS_ORIGIN=http://localhost:5173

# Frontend Configuration
VITE_API_URL=http://localhost:4000/api
```

### 3. Installation
Install dependencies in the root (this will automatically configure both client and server thanks to npm workspaces):
```bash
npm install
```

### 4. Seed the Database
Populate your database with sample bugs and dynamic transition histories:
```bash
npm run seed
```

### 5. Start Development Servers
Run both client and server concurrently with a single command:
```bash
npm run dev
```
- **Frontend URL**: `http://localhost:5173`
- **Backend Health Check**: `http://localhost:4000/api/health`

---

## 🚀 Production Deployment Guide

Deploying this multi-tier application involves configuring a cloud-hosted MongoDB instance (MongoDB Atlas), deploying the REST API to **Render**, and hosting the frontend client on **Netlify**.

---

### Step 1: Database Setup (MongoDB Atlas)
1. Sign up/log in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a new **Free Tier (M0)** Cluster.
3. Under **Database Access**, create a user with a secure password and standard read/write permissions.
4. Under **Network Access**, add `0.0.0.0/0` to allow traffic from Render and Netlify.
5. Go to your cluster **Database** view, click **Connect** -> **Drivers**, and copy the connection string. Replace the password placeholder with your database user password:
   ```text
   mongodb+srv://<username>:<password>@cluster0.xxxx.mongodb.net/bug_tracker?retryWrites=true&w=majority
   ```

---

### Step 2: Backend Deployment (Render)
1. Sign in to [Render](https://render.com).
2. Click **New +** -> **Web Service**.
3. Connect your GitHub repository.
4. In the configuration dashboard, set:
   - **Name**: `bug-tracker-backend` (or custom name)
   - **Runtime**: `Node`
   - **Root Directory**: `server` (Important: points Render directly to the backend directory)
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Click **Advanced**, and add the following **Environment Variables**:
   - `NODE_ENV`: `production`
   - `PORT`: `10000` (Render's default)
   - `MONGODB_URI`: *Your MongoDB Atlas Connection String*
   - `CORS_ORIGIN`: *Your future Netlify frontend URL (e.g. `https://your-app.netlify.app`)*
6. Click **Create Web Service**. Once deployed, copy your service's live URL (e.g. `https://bug-tracker-backend.onrender.com`).

---

### Step 3: Frontend Deployment (Netlify)
Netlify hosts client-side Single Page Applications (SPAs) extremely efficiently.

#### 1. SPA Routing Configuration
Because the application uses client-side routing (`react-router-dom`), you must configure Netlify to redirect all navigation paths back to `index.html`. 
Create a file named `_redirects` inside your `client/public/` folder (or verify it compiles to `client/dist/_redirects`) with the following content:
```text
/*    /index.html   200
```

#### 2. Deploy via Netlify Dashboard
1. Log in to [Netlify](https://www.netlify.com).
2. Click **Add new site** -> **Import from an existing project**.
3. Select your git provider and authorize your repository.
4. Set the following Build & Deploy configurations:
   - **Base directory**: `client` (Important: points Netlify directly to the React application)
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
5. Go to **Site Configuration** -> **Environment variables** -> **Add a variable**:
   - Add `VITE_API_URL` with your Render backend API URL (e.g., `https://bug-tracker-backend.onrender.com/api`).
6. Click **Deploy Site**. Netlify will build the production assets and serve your bug tracker application under a secure HTTPS subdomain!

---

## 🧪 Testing & Verification

### Automated Tests
Run unit and integration tests written for controllers, database operations, and analytics:
```bash
npm run test
```

### Static Analysis
Perform lint checks on both client and server:
```bash
npm run lint
```

---

## 📝 API Overview

The backend serves a unified API responding with standard success and error envelopes.

### General & Health
- `GET /api/health` - Check health status and database connectivity.

### Bugs CRUD
- `GET /api/bugs` - Get filtered, searched, and paginated bugs.
- `POST /api/bugs` - Create a new bug and save its initial progress transition.
- `GET /api/bugs/:id` - Fetch bug details with transition history.
- `PATCH /api/bugs/:id` - Perform partial updates (creates a transition history record if `progress` changes).
- `DELETE /api/bugs/:id` - Soft-deletes a bug.

### Reporters
- `GET /api/reporters` - Returns unique list of active reporters for frontend filters.

### Analytics Endpoints
- `GET /api/analytics/summary` - General metrics (averages, totals, transition counters).
- `GET /api/analytics/severity-distribution` - Severity counters.
- `GET /api/analytics/progress-distribution` - Progress status counters.
- `GET /api/analytics/recent-activity` - Feed of latest updates.
- `GET /api/analytics/funnel` - Chronological conversion funnel.
