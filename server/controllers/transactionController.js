const Transaction = require("../models/Transaction");

// GET /api/transactions
const getTransactions = async (req, res) => {
  try {
    const { type, category, month } = req.query;

    // SHOW ALL TRANSACTIONS
    let query = {};

    if (type && type !== "all") query.type = type;
    if (category && category !== "all") query.category = category;

    if (month) {
      const [year, mon] = month.split("-").map(Number);

      query.date = {
        $gte: new Date(year, mon - 1, 1),
        $lt: new Date(year, mon, 1),
      };
    }

    const transactions = await Transaction.find(query).sort({ date: -1 });

    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/transactions
const createTransaction = async (req, res) => {
  const { type, amount, category, description, date } = req.body;

  if (!type || !amount || !category) {
    return res
      .status(400)
      .json({ message: "type, amount, category are required" });
  }

  try {
    const txn = await Transaction.create({
      type,
      amount: Number(amount),
      category,
      description,
      date: date || Date.now(),
    });

    res.status(201).json(txn);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// PUT /api/transactions/:id
const updateTransaction = async (req, res) => {
  try {
    const txn = await Transaction.findById(req.params.id);

    if (!txn)
      return res.status(404).json({ message: "Transaction not found" });

    const updated = await Transaction.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/transactions/:id
const deleteTransaction = async (req, res) => {
  try {
    const txn = await Transaction.findById(req.params.id);

    if (!txn)
      return res.status(404).json({ message: "Transaction not found" });

    await txn.deleteOne();

    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};
