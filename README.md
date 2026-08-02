# CampusEventHub

Inter-college event management platform.

## Prerequisites

- Node.js 18+
- PostgreSQL 14+

## Setup

### 1. Database

Create a PostgreSQL database:

```sql
CREATE DATABASE campuseventhub;
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` with your PostgreSQL credentials:
```
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/campuseventhub
JWT_SECRET=any_long_random_string_here
PORT=5000
```

Start the backend:
```bash
npm run dev
```

The server will auto-create all tables and seed demo data on first run.

### 3. Frontend

In a new terminal:
```bash
cd frontend
npm install
npm start
```

Open http://localhost:3000

## Demo Accounts

| Role          | Email                     | Password    |
|---------------|---------------------------|-------------|
| Student       | john@university.edu       | password123 |
| College Admin | sarah@university.edu      | password123 |
| Super Admin   | admin@university.edu      | password123 |

## Features

- **Students**: Browse events, register, track registration status, leave feedback
- **College Admins**: Create/edit/delete events, approve/reject registrations, view analytics
- **Super Admins**: Everything above + user management, admin logs, platform-wide stats

## Project Structure

```
campuseventhub/
├── backend/
│   ├── db/index.js          # DB connection + schema + seed
│   ├── middleware/auth.js   # JWT auth + role middleware
│   ├── routes/
│   │   ├── auth.js          # Register, login, /me
│   │   ├── events.js        # CRUD events
│   │   ├── registrations.js # Register/approve/reject
│   │   ├── feedback.js      # Feedback + ratings
│   │   └── admin.js         # Stats, users, logs
│   └── server.js            # Express entry point
└── frontend/
    └── src/
        ├── context/AuthContext.js
        ├── components/
        │   ├── Navbar.js
        │   ├── EventModal.js
        │   └── EventFormModal.js
        └── pages/
            ├── Login.js
            ├── Register.js
            ├── Events.js
            ├── Dashboard.js
            ├── StudentDashboard.js
            └── AdminDashboard.js
```

## API Endpoints

| Method | Endpoint                          | Auth        | Description           |
|--------|-----------------------------------|-------------|------------------------|
| POST   | /api/auth/register                | Public      | Create account         |
| POST   | /api/auth/login                   | Public      | Login                  |
| GET    | /api/auth/me                      | JWT         | Current user           |
| GET    | /api/events                       | Public      | List events (filtered) |
| POST   | /api/events                       | Admin       | Create event           |
| PUT    | /api/events/:id                   | Admin       | Update event           |
| DELETE | /api/events/:id                   | Admin       | Delete event           |
| POST   | /api/registrations                | Student     | Register for event     |
| GET    | /api/registrations/my             | JWT         | My registrations       |
| PATCH  | /api/registrations/:id            | Admin       | Approve/reject         |
| POST   | /api/feedback                     | Student     | Submit feedback        |
| GET    | /api/feedback/event/:id           | Public      | Event feedback         |
| GET    | /api/admin/stats                  | Admin       | Dashboard stats        |
| GET    | /api/admin/users                  | Super Admin | All users              |
| GET    | /api/admin/logs                   | Super Admin | Admin action logs      |
