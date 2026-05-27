# ⚽ FC United — Football Club Management System

A complete, full-stack football club management platform built with the MERN stack (MongoDB, Express, React, Node.js).

---

## 🎮 Demo Login Credentials

| Role        | Email                    | Password       |
|-------------|--------------------------|----------------|
| **Admin**   | admin@gmail.com          | admin123       |
| **Coach**   | coach@gmail.com          | coach123       |
| **Player**  | player@gmail.com         | player123      |
| **Accountant** | accountant@gmail.com  | accountant123  |

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free tier works)
- npm or yarn

### 1. Clone / Extract the project
```bash
unzip football-club-management.zip
cd football-club
```

### 2. Setup Backend
```bash
cd backend
cp .env.example .env
# Edit .env and add your MongoDB connection string
npm install
npm run dev
```

### 3. Setup Frontend
```bash
cd ../frontend
npm install
npm run dev
```

### 4. Seed the Database (optional but recommended)
```bash
cd backend
npm run seed
```

The app will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

---

## 🗄️ MongoDB Atlas Setup

1. Go to [https://cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a free account and a new cluster
3. Create a database user under **Database Access**
4. Whitelist your IP under **Network Access** (or use `0.0.0.0/0` for development)
5. Click **Connect** → **Connect your application** and copy the connection string
6. Replace the `MONGODB_URI` in `backend/.env` with your connection string:
   ```
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/football_club?retryWrites=true&w=majority
   ```

---

## 🏗️ Project Structure

```
football-club/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      # Login, register, profile
│   │   ├── userController.js      # User CRUD, dashboard stats
│   │   ├── playerController.js    # Player profiles, stats
│   │   ├── matchController.js     # Match schedules & results
│   │   ├── attendanceController.js# Attendance tracking
│   │   ├── financeController.js   # Financial records
│   │   └── performanceController.js # Performance metrics
│   ├── middleware/
│   │   ├── auth.js                # JWT protect + role authorize
│   │   └── error.js               # Global error handler
│   ├── models/
│   │   ├── User.js                # User schema
│   │   ├── Player.js              # Player profile schema
│   │   ├── Coach.js               # Coach profile schema
│   │   ├── Match.js               # Match schema
│   │   ├── Attendance.js          # Attendance schema
│   │   ├── Finance.js             # Finance schema
│   │   └── Performance.js         # Performance schema
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── players.js
│   │   ├── matches.js
│   │   ├── attendance.js
│   │   ├── finance.js
│   │   └── performance.js
│   ├── utils/
│   │   └── seeder.js              # Database seeder
│   ├── server.js                  # Express app entry
│   ├── .env                       # Environment variables
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── common/            # Reusable components
    │   │   │   ├── Badge.jsx
    │   │   │   ├── LoadingSpinner.jsx
    │   │   │   ├── Modal.jsx
    │   │   │   ├── PageHeader.jsx
    │   │   │   └── StatCard.jsx
    │   │   └── layout/
    │   │       └── DashboardLayout.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx    # Auth state management
    │   ├── pages/
    │   │   ├── auth/LoginPage.jsx
    │   │   ├── admin/             # Admin dashboard & pages
    │   │   ├── coach/             # Coach dashboard & pages
    │   │   ├── player/            # Player dashboard
    │   │   ├── accountant/        # Finance dashboard
    │   │   ├── AttendancePage.jsx # Shared attendance page
    │   │   ├── PerformancePage.jsx# Shared performance page
    │   │   ├── ProfilePage.jsx    # User profile
    │   │   └── SchedulePage.jsx   # Match schedule
    │   ├── utils/
    │   │   └── api.js             # Axios API client
    │   ├── App.jsx                # Router setup
    │   ├── main.jsx               # Entry point
    │   └── index.css              # Global styles + Tailwind
    ├── index.html
    ├── tailwind.config.js
    ├── vite.config.js
    └── package.json
```

---

## 📡 API Documentation

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/register` | Register new user |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/me` | Update profile |
| PUT | `/api/auth/change-password` | Change password |

### Users (Admin only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | Get all users |
| POST | `/api/users` | Create user |
| GET | `/api/users/:id` | Get single user |
| PUT | `/api/users/:id` | Update user |
| DELETE | `/api/users/:id` | Deactivate user |
| GET | `/api/users/stats/dashboard` | Dashboard stats |

### Players
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/players` | Get all players |
| POST | `/api/players` | Create player profile |
| GET | `/api/players/:id` | Get player details |
| PUT | `/api/players/:id` | Update player |
| PUT | `/api/players/:id/stats` | Update player stats |
| GET | `/api/players/me` | Get own profile (player) |

### Matches
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/matches` | Get all matches |
| POST | `/api/matches` | Schedule match |
| GET | `/api/matches/:id` | Get match details |
| PUT | `/api/matches/:id` | Update match |
| DELETE | `/api/matches/:id` | Delete match |
| GET | `/api/matches/stats` | Match statistics |

### Attendance
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/attendance` | Get records |
| POST | `/api/attendance` | Add record |
| POST | `/api/attendance/bulk` | Bulk add records |
| PUT | `/api/attendance/:id` | Update record |
| DELETE | `/api/attendance/:id` | Delete record |
| GET | `/api/attendance/summary` | Attendance summary |

### Finance (Admin/Accountant)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/finance` | Get transactions |
| POST | `/api/finance` | Add transaction |
| PUT | `/api/finance/:id` | Update transaction |
| DELETE | `/api/finance/:id` | Delete transaction |
| GET | `/api/finance/summary` | Financial summary |

### Performance
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/performance` | Get records |
| POST | `/api/performance` | Add record |
| PUT | `/api/performance/:id` | Update record |
| DELETE | `/api/performance/:id` | Delete record |
| GET | `/api/performance/player/:id/summary` | Player summary |

---

## 🔐 Role Permissions

| Feature | Admin | Coach | Player | Accountant |
|---------|:-----:|:-----:|:------:|:----------:|
| User Management | ✅ | ❌ | ❌ | ❌ |
| Player Management | ✅ | ✅ (view/edit) | 👁 (own) | ❌ |
| Match Management | ✅ | ✅ | 👁 | ❌ |
| Attendance | ✅ | ✅ | 👁 (own) | ❌ |
| Performance | ✅ | ✅ | 👁 (own) | ❌ |
| Finance | ✅ | ❌ | ❌ | ✅ |

---

## ⚙️ Environment Variables

### Backend (.env)
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d
NODE_ENV=development
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🛠️ Tech Stack

**Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs  
**Frontend:** React 18, React Router v6, Axios, Tailwind CSS, Chart.js, react-hot-toast, react-icons  
**Architecture:** MVC, REST API, Protected Routes, Role-Based Access Control

