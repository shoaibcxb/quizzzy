# Quizzy - Full Stack Quiz Web App

A production-ready full-stack quiz platform with secure authentication, creator-only analytics, attempt tracking, and complete dark mode support.

## Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB + Mongoose
- Auth: JWT (Bearer token)

## Features Implemented

- User registration/login with hashed passwords and JWT authentication
- Quiz creation for authenticated users (title, description, questions, choices, one correct answer)
- Quiz listing and participation for logged-in users
- Instant score calculation after submission
- Attempt persistence in database
- Strict creator-only result visibility and analytics endpoints
- Creator dashboard with per-quiz attempts and average score
- Light/Dark mode toggle with:
  - default from `prefers-color-scheme`
  - localStorage persistence
  - smooth theme transitions and accessible colors
- REST API organization for auth, quizzes, attempts, results, dashboard

## Folder Structure

```text
Quizzzy/
├── client/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── package.json
│   └── .env.example
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── server.js
│   ├── package.json
│   └── .env.example
└── README.md
```

## Setup

### 1) Backend

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

### 2) Frontend

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`, backend on `http://localhost:5000`.

## API Endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Quizzes

- `GET /api/quizzes` (browse)
- `POST /api/quizzes` (create, authenticated)
- `GET /api/quizzes/:id` (take quiz data)

### Submissions / Results

- `POST /api/quizzes/:id/attempt` (submit quiz)
- `GET /api/quizzes/:id/results` (creator only)

### Dashboard

- `GET /api/dashboard` (creator summaries)

## Security Notes

- Passwords are hashed with bcrypt.
- JWT middleware protects private routes.
- Results endpoint enforces ownership check:
  - only quiz creator can access participant scores and analytics.
  - non-owners receive `403 Forbidden`.

## Optional Features You Can Extend

- Per-quiz timer fields and countdown on take page
- Leaderboard for each quiz (creator-only visibility)
- Richer quiz CRUD (update/delete)
# quizzzy
