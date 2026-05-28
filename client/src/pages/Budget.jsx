import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

const BUDGET_CATS = ["Overall","Food","Transport","Shopping","Bills","Education","Health","Entertainment","Rent"];

export default function Budget() {
  const { user }              = useAuth();
  const [budgets, setBudgets] = useState([]);
  const [form, setForm]       = useState({ category: "Food", limit: "", month: new Date().toISOString().slice(0,7) });
  const [loading, setLoading] = useState(true);
  const cur = user?.currency || "₹";

  const fetchBudgets = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get("/api/budgets?month=" + form.month);
      setBudgets(data);
    } catch { toast.error("Failed to load budgets"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchBudgets(); }, [form.month]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.limit || Number(form.limit) <= 0) return toast.error("Enter a valid limit");
    try {
      await axios.post("/api/budgets", { ...form, limit: Number(form.limit) });
      toast.success("Budget saved!");
      setForm(f => ({ ...f, limit: "" }));
      fetchBudgets();
    } catch (err) { toast.error(err.response?.data?.message || "Failed"); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this budget?")) return;
    try {
      await axios.delete("/api/budgets/" + id);
      toast.success("Budget removed!");
      fetchBudgets();
    } catch { toast.error("Delete failed"); }
  };

  const alertCount = budgets.filter(b => b.alert).length;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-2">🎯 Budget Manager</h1>
      <p className="text-gray-400 text-sm mb-6">Set monthly spending limits. Get alerted when you hit 80%.</p>

      {alertCount > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 flex items-center gap-3">
          <span className="text-2xl">⚠️</span>
          <div>
            <p className="font-semibold text-red-700">Budget Alert!</p>
            <p className="text-sm text-red-600">{alertCount} budget{alertCount > 1 ? "s are" : " is"} at or above 80% of the limit!</p>
          </div>
        </div>
      )}

      {/* Set Budget Form */}
      <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
        <h2 className="font-semibold text-gray-700 mb-4">➕ Set Budget</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Category</label>
            <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}
              className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">
              {BUDGET_CATS.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Limit ({cur})</label>
            <input type="number" min="1" value={form.limit} onChange={e => setForm({...form, limit: e.target.value})}
              placeholder="e.g. 5000" className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Month</label>
            <input type="month" value={form.month} onChange={e => setForm({...form, month: e.target.value})}
              className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
          <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-lg transition-colors">
            Save Budget
          </button>
        </form>
      </div>

      {/* Budget Cards */}
      {loading ? (
        <p className="text-center text-gray-400 mt-10">Loading budgets...</p>
      ) : budgets.length === 0 ? (
        <div className="text-center mt-16 text-gray-400">
          <p className="text-4xl mb-3">🎯</p>
          <p>No budgets set for this month yet. Add one above!</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {budgets.map(b => {
            const pct = Math.min(b.pct, 100);
            const barColor = pct >= 100 ? "bg-red-500" : pct >= 80 ? "bg-orange-400" : "bg-emerald-500";
            return (
              <div key={b._id} className={"bg-white rounded-xl shadow-sm border p-5 " + (b.alert ? "border-orange-300" : "border-gray-100")}>
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="font-semibold text-gray-800">{b.category}</p>
                    <p className="text-xs text-gray-400">{b.month}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {b.alert && <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-semibold">⚠️ Alert</span>}
                    <button onClick={() => handleDelete(b._id)} className="text-red-400 hover:text-red-600 text-xs">✕</button>
                  </div>
                </div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600">Spent: <span className="font-semibold text-red-600">{cur}{(b.spent || 0).toLocaleString("en-IN")}</span></span>
                  <span className="text-gray-600">Limit: <span className="font-semibold">{cur}{b.limit.toLocaleString("en-IN")}</span></span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-3">
                  <div className={"h-3 rounded-full transition-all " + barColor} style={{ width: pct + "%" }} />
                </div>
                <p className="text-right text-xs text-gray-400 mt-1">{b.pct}% used</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
