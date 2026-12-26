# FinWise – AI-Powered Finance Management System

**FinWise** is a full-stack, production-quality **MERN (MongoDB, Express.js, React.js, Node.js)** personal finance management application featuring JWT authentication, real-time expense and income tracking, automatic expense categorization, interactive Recharts analytics, monthly budget predictions, and AI-powered financial insights with a built-in rule-based fallback engine.

![FinWise Landing Page](docs/screenshots/homepage.png)

---

## Table of Contents

- [Project Overview](#project-overview)
- [Main Features](#main-features)
- [Technology Stack](#technology-stack)
- [Application Screenshots](#application-screenshots)
- [Project Folder Structure](#project-folder-structure)
- [Installation & Setup](#installation--setup)
- [Environment Variables](#environment-variables)
- [API Overview](#api-overview)
- [Database Models Overview](#database-models-overview)
- [AI Integration & Rule-Based Fallback](#ai-integration--rule-based-fallback)
- [Future Enhancements](#future-enhancements)
- [Developer Information](#developer-information)

---

## Project Overview

Managing personal finances requires more than static spreadsheets. FinWise provides a unified fintech dashboard where users can securely log income and expenses, filter and search their transaction history, configure monthly and category-level budgets, forecast month-end spending, and receive personalized AI-driven financial recommendations backed by live MongoDB data.

---

## Main Features

- **JWT Authentication & User Isolation**: Secure registration and login with `bcryptjs` password hashing, protected REST APIs, and strict per-user data ownership checks.
- **Interactive Financial Dashboard**: Live summary cards (Total Balance, Total Income, Total Expenses, Monthly Savings), recent transactions, budget progress, AI highlight, and Recharts visualizations.
- **Expense & Income Management**: Full CRUD operations (Add, Edit, Delete, View Details), search by keyword, and filter by type, category, date range, and amount.
- **Automatic Expense Categorization**: One-click smart categorization across `Food`, `Shopping`, `Travel`, `Education`, `Healthcare`, `Entertainment`, `Bills`, and `Others` (plus income sources).
- **AI Spending Analysis**: Computes a Financial Health Score (0–100), identifies spending patterns, flags unnecessary discretionary habits, detects statistical spending spikes, and provides personalized saving suggestions.
- **Monthly Budget & Predictions**: Set monthly spending limits and category caps, track real-time utilization, receive threshold warnings, and compare actual spending against estimated month-end projections.
- **Financial Analytics & Reports**: Category-wise expense Pie chart, Income vs. Expense Bar chart, Monthly Spending & Savings Trend Line charts, and a monthly financial summary table.
- **Profile, Settings & Dark Mode**: Update user profile, preferred currency (`INR`, `USD`, `EUR`, `GBP`), password, and Light/Dark theme preferences.

---

## Technology Stack

### Frontend
- **React.js 18** + **Vite**
- **Tailwind CSS** (with Dark Mode support)
- **Recharts** (Pie, Bar, Area, and Line charts)
- **Lucide React** icons
- **Axios** with JWT request interceptors
- **React Router DOM v6**

### Backend
- **Node.js** & **Express.js**
- **JWT (`jsonwebtoken`)** authentication
- **bcryptjs** password hashing
- **CORS** & **dotenv**

### Database
- **MongoDB** & **Mongoose** ODM

### AI Integration
- Supports **Google Gemini** or **OpenAI** via server-side environment variables (`AI_API_KEY`, `AI_PROVIDER`)
- Includes a built-in **Rule-Based Financial Analysis Engine** fallback when no external API key is configured

---

## Application Screenshots

### 1. Financial Dashboard
Live summary cards, Income vs. Expenses bar chart, Expense Breakdown donut chart, Monthly Spending & Savings trend, Budget Progress, and AI summary.

![FinWise Dashboard](docs/screenshots/dashboard.png)

### 2. Expense & Income Management
Full transaction ledger with Add/Edit/Delete modals, Auto-Categorize button, search bar, and multi-criteria filters.

![FinWise Transactions](docs/screenshots/transactions.png)

### 3. AI Spending Analysis
Health score, monthly summary, detected spending patterns, highest categories, unusual spending spike alerts, and saving recommendations.

![FinWise AI Insights](docs/screenshots/ai-insights.png)

### 4. Monthly Budget & Predictions
Actual spend vs. remaining budget clearly separated from estimated month-end predictions and safe daily caps.

![FinWise Budget and Predictions](docs/screenshots/budget.png)

### 5. Financial Analytics & Reports
Multi-month Recharts visualizations and a structured monthly financial summary table.

![FinWise Analytics](docs/screenshots/analytics.png)

### 6. Authentication
Clean, responsive Sign In and Create Account views backed by JWT and bcryptjs.

![FinWise Login](docs/screenshots/login.png)

### 7. Meet the Developer Section
Dedicated developer profile card and footer attribution on the FinWise homepage.

![Meet the Developer](docs/screenshots/developer.png)

---

## Project Folder Structure

```text
FinWise – AI Finance Management System/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── aiController.js
│   │   ├── analyticsController.js
│   │   ├── authController.js
│   │   ├── budgetController.js
│   │   ├── transactionController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── Budget.js
│   │   ├── Transaction.js
│   │   └── User.js
│   ├── routes/
│   │   ├── aiRoutes.js
│   │   ├── analyticsRoutes.js
│   │   ├── authRoutes.js
│   │   ├── budgetRoutes.js
│   │   ├── transactionRoutes.js
│   │   └── userRoutes.js
│   ├── services/
│   │   └── aiService.js
│   ├── utils/
│   │   ├── generateToken.js
│   │   └── validators.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Logo.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── StatCard.jsx
│   │   │   └── TransactionModal.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── layouts/
│   │   │   └── DashboardLayout.jsx
│   │   ├── pages/
│   │   │   ├── AIInsightsPage.jsx
│   │   │   ├── AnalyticsPage.jsx
│   │   │   ├── AuthPage.jsx
│   │   │   ├── BudgetPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── LandingPage.jsx
│   │   │   ├── SettingsPage.jsx
│   │   │   └── TransactionsPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── utils/
│   │   │   └── formatters.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── docs/
│   └── screenshots/
├── .gitignore
└── README.md
```

---

## Installation & Setup

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** (local MongoDB instance or MongoDB Atlas URI)
- **Git**

### 1. Clone the Repository
```bash
git clone https://github.com/kumarshahial-pixel/finwise-ai-finance-management-system.git
cd finwise-ai-finance-management-system
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT_SECRET
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The frontend runs on `http://localhost:5173` and the backend API runs on `http://localhost:5000`.

---

## Environment Variables

### `backend/.env`
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/finwise
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:5173
AI_API_KEY=
AI_PROVIDER=gemini
```

### `frontend/.env`
```env
VITE_API_URL=http://localhost:5000/api
```

> **Security Note:** `.env` files are excluded from version control via `.gitignore`. Never expose `AI_API_KEY` or `JWT_SECRET` in frontend code.

---

## API Overview

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user and return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Private | Get authenticated user profile |
| `PUT` | `/api/users/profile` | Private | Update profile & theme preference |
| `PUT` | `/api/users/password` | Private | Change account password |
| `GET` | `/api/transactions` | Private | List transactions with search & filters |
| `POST` | `/api/transactions` | Private | Create income/expense (supports auto-categorization) |
| `PUT` | `/api/transactions/:id` | Private | Update a user-owned transaction |
| `DELETE` | `/api/transactions/:id` | Private | Delete a user-owned transaction |
| `POST` | `/api/transactions/auto-categorize` | Private | Preview category from title & notes |
| `GET` | `/api/budgets` | Private | Get monthly budget, actuals, & predictions |
| `POST` | `/api/budgets` | Private | Create or update monthly budget & category limits |
| `GET` | `/api/analytics/dashboard` | Private | Fetch dashboard totals, charts, & AI summary |
| `GET` | `/api/analytics/reports` | Private | Fetch multi-month financial analytics |
| `GET` | `/api/ai/insights` | Private | Generate AI or rule-based spending insights |

---

## Database Models Overview

- **User (`models/User.js`)**: Stores `name`, unique `email`, hashed `password`, `currency`, `monthlyIncomeGoal`, `themePreference`, and `occupation`.
- **Transaction (`models/Transaction.js`)**: Indexed by `user` and `date`; stores `type` (`income` | `expense`), `title`, `amount`, `category`, `date`, `notes`, `paymentMethod`, `isRecurring`, and `autoCategorized`.
- **Budget (`models/Budget.js`)**: Compound unique index on `{ user, month, year }`; stores `totalBudget`, `alertThreshold`, `categoryBudgets`, and `notes`.

---

## AI Integration & Rule-Based Fallback

FinWise's AI service (`backend/services/aiService.js`) aggregates the authenticated user's live MongoDB transactions and budget data:
1. **External AI Mode**: When `AI_API_KEY` is provided in `backend/.env`, FinWise queries Gemini (`gemini-2.0-flash`) or OpenAI (`gpt-4o-mini`) on the backend to generate structured JSON insights.
2. **Rule-Based Fallback Engine**: When `AI_API_KEY` is absent or an external API call fails, FinWise automatically executes its built-in statistical and rule-based financial analysis engine—computing essential vs. discretionary ratios, month-over-month spending changes, statistical outlier spikes (`mean + 1.35 * stdDev`), and actionable saving targets.

---

## Future Enhancements

- CSV / PDF monthly financial report export.
- Recurring transaction scheduler and automated bill reminders.
- Bank SMS / statement parser for bulk transaction import.
- Multi-currency live exchange rate conversion.

---

## Developer Information

**Developed by Shahil Kumar**  
Full-Stack MERN Stack Developer

- **GitHub:** [https://github.com/kumarshahial-pixel](https://github.com/kumarshahial-pixel)
- **Email:** [kumarshahial@gmail.com](mailto:kumarshahial@gmail.com)
- **Mobile:** [7482933897](tel:7482933897)
