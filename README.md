# CHIAC Poll App

A full-stack polling application built with **React**, **Node.js**, **Express**, and **MongoDB Atlas**.

## Project Structure

```
CHIAC_PollApp/
  frontend/          ← React + Vite app
  backend/
    models/          ← Mongoose schemas (User, Poll, Vote, Comment)
    routes/          ← Express route handlers (auth, polls, users)
    middleware/      ← JWT authentication middleware
    index.js         ← Server entry point
    .env.example     ← Environment variable template
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/your-username/CHIAC_PollApp.git
cd CHIAC_PollApp
```

### 2. Set up environment variables

```bash
cd backend
cp .env.example .env
```

Open `backend/.env` and fill in your **MongoDB Atlas** connection string and a JWT secret.

### 3. Install dependencies

```bash
# From the project root
cd frontend && npm install
cd ../backend && npm install
```

### 4. Run the app

Open **two terminals**:

**Terminal 1 — Backend:**
```bash
npm run backend
```
Runs on http://localhost:5000

**Terminal 2 — Frontend:**
```bash
npm run frontend
```
Runs on http://localhost:5173

## Features

- 🗳️ Create, vote on, edit, and delete polls
- 💬 Comment on polls
- 🔒 Close polls to stop voting
- 🔍 Search and paginate polls
- 👤 User profiles with stats
- 🔐 JWT-based authentication
