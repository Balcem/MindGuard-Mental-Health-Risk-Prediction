# 🧠 MindGuard — Mental Health Intelligence Platform

An AI-powered mental health platform that predicts and monitors mental health risks, provides data-driven insights, and uses an intelligent chatbot to answer critical questions.

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Recharts |
| Backend | .NET 8 Web API |
| Database | SQLite (file-based, zero configuration) |
| Auth | JWT Bearer Tokens |
| Charts | Recharts |

---

## 🚀 Quick Start (5 minutes)

### Prerequisites

- [Node.js 18+](https://nodejs.org/)
- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8)

### Option A: Automated Start

```bash
# From the project root
chmod +x start.sh
./start.sh
```

### Option B: Manual Start

#### 1. Start the Backend

```bash
cd backend/MindGuard.API
dotnet restore
dotnet run
# API runs at: http://localhost:5000
# Swagger UI at: http://localhost:5000/swagger
```

#### 2. Start the Frontend (new terminal)

```bash
cd frontend
npm install
npm run dev
# App runs at: http://localhost:5173
```

### 3. Login

Open http://localhost:5173

| Credential | Value |
|-----------|-------|
| Email | admin@mindguard.com |
| Password | Admin@123 |

---

## 📁 Project Structure

```
MindGuard/
├── backend/
│   └── MindGuard.API/
│       ├── Controllers/         # API endpoints
│       │   ├── AuthController.cs
│       │   ├── PatientsController.cs
│       │   ├── DashboardController.cs
│       │   └── OtherControllers.cs  (Chat, Reports, Users)
│       ├── Data/
│       │   └── AppDbContext.cs  # EF Core + seeded data
│       ├── DTOs/                # Request/Response models
│       ├── Models/              # Domain entities
│       ├── Services/            # Business logic
│       │   ├── JwtService.cs
│       │   └── ChatService.cs
│       ├── Program.cs           # App configuration
│       └── appsettings.json
│
└── frontend/
    └── src/
        ├── assets/styles/       # Global CSS design system
        ├── components/          # Reusable UI components
        ├── context/             # React context (Auth)
        ├── pages/               # Route pages
        │   ├── LoginPage.jsx
        │   ├── DashboardPage.jsx
        │   ├── AnalyticsPage.jsx
        │   ├── PatientsPage.jsx
        │   ├── PatientDetailPage.jsx
        │   ├── ChatbotPage.jsx
        │   ├── ReportsPage.jsx
        │   └── UsersPage.jsx
        └── services/
            └── api.js           # Axios API client
```

---

## ✨ Features

### 🏠 Overview Dashboard
- Real-time KPIs: total individuals, high risk count, critical cases, average risk score
- Risk distribution pie chart
- Department risk bar chart
- Quick navigation actions

### 📊 Analytics Dashboard
- 6-month risk trend line chart
- Department radar chart
- Feature importance visualization (Depression 30%, Stress 25%, Anxiety 25%, etc.)
- Detailed department breakdown table

### 👥 Individual Analysis
- Full CRUD operations for patient records
- Risk score auto-calculated from 6 factors
- Filterable table with pagination
- Detail view with radar profile, metric bars, clinical notes

### 🤖 AI Assistant
- Natural language queries about organizational risk data
- Real-time database-backed responses
- Suggested question shortcuts
- Chat history saved per user

### 📄 Reports
- CSV export with department/risk level filtering
- Organization-wide summary stats
- Department-level report with intervention recommendations

### 👤 User Management (Admin)
- Full CRUD for users
- Role-based access: Admin, Analyst, Viewer
- Department assignment

---

## 🔐 Role Permissions

| Feature | Admin | Analyst | Viewer |
|---------|-------|---------|--------|
| View Dashboard | ✅ | ✅ | ✅ |
| View Analytics | ✅ | ✅ | ✅ |
| View Individuals | ✅ | ✅ | ✅ |
| Add/Edit Individuals | ✅ | ✅ | ❌ |
| Delete Individuals | ✅ | ❌ | ❌ |
| AI Chatbot | ✅ | ✅ | ✅ |
| Export Reports | ✅ | ✅ | ✅ |
| User Management | ✅ | ❌ | ❌ |

---

## 🧮 Risk Score Formula

```
Risk Score = (Stress × 0.25) + (Anxiety × 0.25) + (Depression × 0.30) 
           + ((10 - WorkLife) × 0.10) + ((10 - Social) × 0.05) + ((10 - Sleep) × 0.05)
```

| Score | Risk Level |
|-------|-----------|
| 0 – 3.49 | Low |
| 3.5 – 5.49 | Medium |
| 5.5 – 7.49 | High |
| 7.5 – 10 | Critical |

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|---------|-------------|
| POST | /api/auth/login | Login |
| POST | /api/auth/register | Register |
| GET | /api/dashboard/kpis | KPI metrics |
| GET | /api/dashboard/department-risk | Dept breakdown |
| GET | /api/dashboard/trends | 6-month trends |
| GET | /api/dashboard/feature-importance | ML weights |
| GET | /api/dashboard/risk-distribution | Risk counts |
| GET | /api/patients | List patients (paginated) |
| POST | /api/patients | Create patient |
| PUT | /api/patients/{id} | Update patient |
| DELETE | /api/patients/{id} | Deactivate |
| POST | /api/chat | AI chat |
| GET | /api/reports/summary | Summary stats |
| GET | /api/reports/csv | Export CSV |
| GET | /api/users | List users (Admin) |
| PUT | /api/users/{id} | Update user (Admin) |

Full interactive docs: http://localhost:5000/swagger

---

## 🗄️ Database

Uses **SQLite** — no installation needed. The database file (`mindguard.db`) is created automatically on first run with 80 seeded patient records and 1 admin user.

To reset: delete `backend/MindGuard.API/mindguard.db`
