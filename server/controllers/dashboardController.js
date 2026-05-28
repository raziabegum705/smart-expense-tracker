const Transaction = require("../models/Transaction");

// GET /api/dashboard/summary?month=YYYY-MM
const getSummary = async (req, res) => {
  try {
    const month = req.query.month || new Date().toISOString().slice(0, 7);
    const [year, mon] = month.split("-").map(Number);
    const start = new Date(year, mon - 1, 1);
    const end   = new Date(year, mon, 1);

    const txns = await Transaction.find({ date: { $gte: start, $lt: end } });

    const totalIncome  = txns.filter(t => t.type === "income").reduce((a, t) => a + t.amount, 0);
    const totalExpense = txns.filter(t => t.type === "expense").reduce((a, t) => a + t.amount, 0);
    const balance      = totalIncome - totalExpense;

    // Category-wise expense breakdown
    const categoryMap = {};
    txns.filter(t => t.type === "expense").forEach(t => {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
    });
    const categoryBreakdown = Object.entries(categoryMap).map(([name, value]) => ({ name, value }));

    // All-time balance
    const allTxns = await Transaction.find();
    const allTimeBalance = allTxns.reduce((acc, t) => acc + (t.type === "income" ? t.amount : -t.amount), 0);

    res.json({ totalIncome, totalExpense, balance, allTimeBalance, categoryBreakdown, txnCount: txns.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/dashboard/monthly  — last 6 months income vs expense
const getMonthlyTrend = async (req, res) => {
  try {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - i);
      const label  = d.toLocaleString("default", { month: "short", year: "2-digit" });
      const start  = new Date(d.getFullYear(), d.getMonth(), 1);
      const end    = new Date(d.getFullYear(), d.getMonth() + 1, 1);
const txns = await Transaction.find({ date: { $gte: start, $lt: end } });
      const income  = txns.filter(t => t.type === "income").reduce((a, t) => a + t.amount, 0);
      const expense = txns.filter(t => t.type === "expense").reduce((a, t) => a + t.amount, 0);
      months.push({ month: label, income, expense });
    }
    res.json(months);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getSummary, getMonthlyTrend };
