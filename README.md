# Bug Tracker

A production-oriented bug tracking application built with React, Express, MongoDB, and Mongoose.

## Features

- Create, edit, list, filter, and soft-delete bugs.
- Track severity: `Critical`, `High`, `Medium`, `Low`, `Trivial`.
- Track progress: `Not Started`, `In Development`, `In Code Review`, `In QA`, `Ready for Release`, `Live`.
- Persist progress transition history for analytics.
- Filter by progress, severity, date reported range, and dynamic reporter names.
- Analytics dashboard with progress distribution, weekly severity trends, funnel counts, and average `In Development` to `Live` time.

## Prerequisites

- Node.js 20+
- npm
- A running MongoDB instance, local or hosted

For local MongoDB, install MongoDB Community Edition or run your preferred local service manager. The app reads the connection string from `MONGODB_URI`.

## Setup

```bash
npm install
cp .env.example server/.env
cp .env.example client/.env
npm run seed
npm run dev
```

Frontend: `http://localhost:5173`

Backend API: `http://localhost:4000/api`

## Environment

Server:

```bash
NODE_ENV=development
PORT=4000
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/bug_tracker
```

Client:

```bash
VITE_API_URL=http://localhost:4000/api
```

## Scripts

- `npm run dev`: start client and server.
- `npm run dev:client`: start Vite only.
- `npm run dev:server`: start Express only.
- `npm run seed`: seed MongoDB with sample bugs and transition history.
- `npm run build`: build the frontend.
- `npm run start`: start the production Express server.
- `npm run test`: run backend tests.
- `npm run lint`: run client and server lint checks.

## Deployment

Set `MONGODB_URI`, `CLIENT_URL`, `PORT`, and `NODE_ENV=production` in the target environment. Build the frontend with `npm run build`; the Express server serves `client/dist` in production.

Use a managed MongoDB provider or any reachable MongoDB instance. No Docker setup is required.
