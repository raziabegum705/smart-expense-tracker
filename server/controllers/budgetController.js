const Budget = require("../models/Budget");
const Transaction = require("../models/Transaction");

// GET /api/budgets?month=YYYY-MM
const getBudgets = async (req, res) => {
  try {
    const month = req.query.month || new Date().toISOString().slice(0, 7);
    const budgets = await Budget.find({ user: req.user._id, month });

    // For each budget, calculate how much is spent this month
    const [year, mon] = month.split("-").map(Number);
    const start = new Date(year, mon - 1, 1);
    const end   = new Date(year, mon, 1);

    const enriched = await Promise.all(
      budgets.map(async (b) => {
        let spent = 0;
        if (b.category === "Overall") {
          // Sum all expenses
          const txns = await Transaction.find({ user: req.user._id, type: "expense", date: { $gte: start, $lt: end } });
          spent = txns.reduce((acc, t) => acc + t.amount, 0);
        } else {
          const txns = await Transaction.find({ user: req.user._id, type: "expense", category: b.category, date: { $gte: start, $lt: end } });
          spent = txns.reduce((acc, t) => acc + t.amount, 0);
        }
        const pct = Math.round((spent / b.limit) * 100);
        return { ...b.toObject(), spent, pct, alert: pct >= 80 };
      })
    );

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/budgets
const createBudget = async (req, res) => {
  const { category, limit, month } = req.body;
  if (!category || !limit || !month)
    return res.status(400).json({ message: "category, limit, month required" });
  try {
    const budget = await Budget.findOneAndUpdate(
      { user: req.user._id, category, month },
      { limit: Number(limit) },
      { upsert: true, new: true }
    );
    res.status(201).json(budget);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE /api/budgets/:id
const deleteBudget = async (req, res) => {
  try {
    const b = await Budget.findById(req.params.id);
    if (!b) return res.status(404).json({ message: "Budget not found" });
    if (b.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized" });
    await b.deleteOne();
    res.json({ message: "Budget deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getBudgets, createBudget, deleteBudget };
