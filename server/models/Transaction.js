const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    user:      { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    type:        { type: String, enum: ["income", "expense"], required: true },
    amount:      { type: Number, required: true, min: 0 },
    category:    {
      type: String,
      required: true,
      enum: ["Food","Transport","Shopping","Bills","Education","Health","Entertainment","Rent","Salary","Freelance","Investment","Other"],
    },
    description: { type: String, trim: true, default: "" },
    date:        { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Transaction", transactionSchema);
