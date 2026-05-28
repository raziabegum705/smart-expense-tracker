const express = require("express");
const router = express.Router();
const { getSummary, getMonthlyTrend } = require("../controllers/dashboardController");
const { protect } = require("../middleware/authMiddleware");

router.use(protect);
router.get("/summary", getSummary);
router.get("/monthly", getMonthlyTrend);

module.exports = router;
