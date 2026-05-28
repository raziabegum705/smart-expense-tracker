# 💰 SpendSmart — Smart Expense Tracker Web App

> A full-stack MERN expense tracker with income/expense management, category-wise analytics, budget alerts, and beautiful Recharts visualizations.

![Stack](https://img.shields.io/badge/Stack-MERN-green) ![Auth](https://img.shields.io/badge/Auth-JWT-blue) ![Charts](https://img.shields.io/badge/Charts-Recharts-orange)

---

## 🧩 Problem Statement
People spend without tracking. By month-end, money is gone — but where? SpendSmart solves this with real-time spending tracking, category breakdowns, budget limits, and visual insights.

---

## ✨ Features

- 🔐 JWT Auth (Register / Login)
- ➕ Add Income & Expense transactions
- ✏️ Edit & Delete transactions
- 📁 12 spending categories (Food, Rent, Transport, etc.)
- 🔍 Filter by type and category
- 📊 Dashboard with Pie Chart (category breakdown)
- 📈 6-Month Income vs Expense Bar Chart
- 🎯 Budget Manager — set limits per category
- ⚠️ Budget Alert when spending hits 80%+
- 💼 All-time balance tracking
- 📱 Responsive UI

---

## 🛠️ Tech Stack

| Layer      | Technology                      |
|------------|---------------------------------|
| Frontend   | React.js + Vite + Tailwind CSS  |
| Backend    | Node.js + Express.js            |
| Database   | MongoDB + Mongoose              |
| Auth       | JWT + bcryptjs                  |
| Charts     | Recharts                        |

---

## 📁 Folder Structure

```
smart-expense-tracker/
├── client/
│   └── src/
│       ├── components/  Navbar
│       ├── context/     AuthContext
│       └── pages/       Login, Register, Dashboard, Transactions, Budget
├── server/
│   ├── config/          db.js
│   ├── controllers/     auth, transaction, budget, dashboard
│   ├── middleware/       authMiddleware
│   ├── models/          User, Transaction, Budget
│   ├── routes/          4 route files
│   └── server.js
├── .gitignore
└── README.md
```

---

## 🚀 API Endpoints

| Method | Endpoint                      | Description                    |
|--------|-------------------------------|--------------------------------|
| POST   | `/api/auth/register`          | Register                       |
| POST   | `/api/auth/login`             | Login                          |
| GET    | `/api/transactions`           | Get transactions (filter)      |
| POST   | `/api/transactions`           | Add transaction                |
| PUT    | `/api/transactions/:id`       | Update transaction             |
| DELETE | `/api/transactions/:id`       | Delete transaction             |
| GET    | `/api/budgets`                | Get budgets with spend %       |
| POST   | `/api/budgets`                | Set/update budget              |
| DELETE | `/api/budgets/:id`            | Delete budget                  |
| GET    | `/api/dashboard/summary`      | Monthly KPIs + pie data        |
| GET    | `/api/dashboard/monthly`      | 6-month trend                  |

---

## ⚙️ How to Run

### Step 1: Clone
```bash
git clone https://github.com/YOUR_USERNAME/smart-expense-tracker.git
cd smart-expense-tracker
```

### Step 2: Backend
```bash
cd server
npm install
copy .env.example .env    # Windows
# nano .env               # Mac/Linux
# Paste your MongoDB Atlas URI
npm run dev
```

### Step 3: Frontend
```bash
cd client
npm install
npm run dev
```

Open → http://localhost:5173

---

## 🔐 .env (server)
```
PORT=5000
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/expense_tracker
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
```

> Reuse same Atlas cluster from other projects — just change DB name to `expense_tracker`

---

## 👩‍💻 Author
**Razia Begum** — B.Tech CSE, Gates Institute of Technology  
GitHub: [github.com/raziabegum705](https://github.com/raziabegum705)
