import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";

const PIE_COLORS = ["#10b981","#3b82f6","#f59e0b","#ef4444","#8b5cf6","#ec4899","#14b8a6","#f97316"];

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary]   = useState(null);
  const [monthly, setMonthly]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const month = new Date().toISOString().slice(0, 7);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [sumRes, monRes] = await Promise.all([
          axios.get("/api/dashboard/summary?month=" + month),
          axios.get("/api/dashboard/monthly"),
        ]);
        setSummary(sumRes.data);
        setMonthly(monRes.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const cur = user?.currency || "₹";

  if (loading) return <p className="text-center mt-20 text-gray-400">Loading dashboard...</p>;

  const kpiCards = [
    { label: "This Month Income",  value: summary?.totalIncome  || 0, color: "border-emerald-500", icon: "📈", textColor: "text-emerald-600" },
    { label: "This Month Expense", value: summary?.totalExpense || 0, color: "border-red-500",     icon: "📉", textColor: "text-red-600"     },
    { label: "This Month Balance", value: (summary?.totalIncome || 0) - (summary?.totalExpense || 0), color: "border-blue-500", icon: "💼", textColor: "text-blue-600" },
    { label: "All Time Balance",   value: summary?.allTimeBalance || 0, color: "border-purple-500", icon: "🏦", textColor: "text-purple-600" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">👋 Hello, {user?.name?.split(" ")[0]}!</h1>
        <p className="text-gray-400 text-sm mt-1">Here's your financial overview for {new Date().toLocaleString("default", { month: "long", year: "numeric" })}</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {kpiCards.map(c => (
          <div key={c.label} className={"bg-white rounded-xl shadow-sm border-l-4 " + c.color + " p-5"}>
            <div className="text-2xl mb-1">{c.icon}</div>
            <p className={"text-xl font-bold " + c.textColor}>{cur}{Number(c.value).toLocaleString("en-IN", { minimumFractionDigits: 0 })}</p>
            <p className="text-xs text-gray-500 mt-1">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">🍕 Category Breakdown</h2>
          {summary?.categoryBreakdown?.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={summary.categoryBreakdown} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({name, percent}) => name + " " + (percent*100).toFixed(0) + "%"}>
                  {summary.categoryBreakdown.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => cur + v.toLocaleString("en-IN")} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-400 text-sm text-center mt-10">No expense data this month.</p>}
        </div>

        {/* Bar Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">📊 6-Month Income vs Expense</h2>
          {monthly.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={monthly} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => cur + v.toLocaleString("en-IN")} />
                <Legend />
                <Bar dataKey="income"  name="Income"  fill="#10b981" radius={[4,4,0,0]} />
                <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-400 text-sm text-center mt-10">No data yet.</p>}
        </div>
      </div>
    </div>
  );
}
