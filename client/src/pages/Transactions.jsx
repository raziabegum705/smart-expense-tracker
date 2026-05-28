import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

const EXPENSE_CATS = ["Food","Transport","Shopping","Bills","Education","Health","Entertainment","Rent","Other"];
const INCOME_CATS  = ["Salary","Freelance","Investment","Other"];

const defaultForm = { type: "expense", amount: "", category: "Food", description: "", date: new Date().toISOString().split("T")[0] };

export default function Transactions() {
  const { user }          = useAuth();
  const [txns, setTxns]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm]   = useState(defaultForm);
  const [editId, setEditId]   = useState(null);
  const [filterType, setFilterType]     = useState("all");
  const [filterCat, setFilterCat]       = useState("all");
  const [showForm, setShowForm]         = useState(false);
  const cur = user?.currency || "₹";

  const currentMonth = new Date().toISOString().slice(0,7);

  const fetchTxns = async () => {
    setLoading(true);
    try {
      const params = { month: currentMonth };
      if (filterType !== "all") params.type = filterType;
      if (filterCat  !== "all") params.category = filterCat;
      const { data } = await axios.get("/api/transactions", { params });
      setTxns(data);
    } catch { toast.error("Failed to load"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTxns(); }, [filterType, filterCat]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.amount || Number(form.amount) <= 0) return toast.error("Enter a valid amount");
    try {
      if (editId) {
        await axios.put("/api/transactions/" + editId, form);
        toast.success("Updated!");
        setEditId(null);
      } else {
        await axios.post("/api/transactions", form);
        toast.success(form.type === "income" ? "Income added!" : "Expense added!");
      }
      setForm(defaultForm);
      setShowForm(false);
      fetchTxns();
    } catch (err) { toast.error(err.response?.data?.message || "Failed"); }
  };

  const handleEdit = (t) => {
    setForm({ type: t.type, amount: t.amount, category: t.category, description: t.description, date: t.date.split("T")[0] });
    setEditId(t._id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this transaction?")) return;
    try {
      await axios.delete("/api/transactions/" + id);
      toast.success("Deleted!");
      fetchTxns();
    } catch { toast.error("Delete failed"); }
  };

  const cats = form.type === "income" ? INCOME_CATS : EXPENSE_CATS;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">💳 Transactions</h1>
        <button onClick={() => { setShowForm(!showForm); setEditId(null); setForm(defaultForm); }}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
          {showForm ? "✕ Cancel" : "+ Add Transaction"}
        </button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
          <h2 className="font-semibold text-gray-700 mb-4">{editId ? "✏️ Edit Transaction" : "➕ New Transaction"}</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Type toggle */}
            <div className="sm:col-span-2 flex gap-3">
              {["income","expense"].map(t => (
                <button key={t} type="button" onClick={() => setForm({...form, type: t, category: t==="income" ? "Salary" : "Food"})}
                  className={"px-5 py-2 rounded-full text-sm font-semibold transition-colors " +
                    (form.type === t ? (t==="income" ? "bg-emerald-600 text-white" : "bg-red-500 text-white") : "bg-gray-100 text-gray-600")}>
                  {t === "income" ? "📈 Income" : "📉 Expense"}
                </button>
              ))}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Amount ({cur})</label>
              <input type="number" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})}
                required min="1" className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="e.g. 500" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Category</label>
              <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}
                className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">
                {cats.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Description</label>
              <input type="text" value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="e.g. Swiggy dinner" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Date</label>
              <input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})}
                className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div className="sm:col-span-2">
              <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-2.5 rounded-lg transition-colors">
                {editId ? "Update Transaction" : "Save Transaction"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-4 flex flex-wrap gap-3">
        <div className="flex gap-2">
          {["all","income","expense"].map(t => (
            <button key={t} onClick={() => setFilterType(t)}
              className={"px-3 py-1.5 rounded-full text-xs font-medium transition-colors " +
                (filterType === t ? "bg-emerald-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200")}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
        <select value={filterCat} onChange={e => setFilterCat(e.target.value)}
          className="border rounded-lg px-3 py-1.5 text-xs focus:outline-none">
          <option value="all">All Categories</option>
          {[...EXPENSE_CATS,...INCOME_CATS].filter((v,i,a)=>a.indexOf(v)===i).map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <p className="text-center text-gray-400 mt-10">Loading...</p>
      ) : txns.length === 0 ? (
        <div className="text-center mt-16 text-gray-400">
          <p className="text-4xl mb-3">📭</p>
          <p>No transactions found.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr>
                <th className="px-4 py-3 text-left">#</th>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-left">Description</th>
                <th className="px-4 py-3 text-left">Category</th>
                <th className="px-4 py-3 text-left">Type</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {txns.map((t, i) => (
                <tr key={t._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-gray-400">{i+1}</td>
                  <td className="px-4 py-3 text-gray-600">{new Date(t.date).toLocaleDateString("en-IN")}</td>
                  <td className="px-4 py-3 text-gray-800">{t.description || "-"}</td>
                  <td className="px-4 py-3">
                    <span className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">{t.category}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={"text-xs font-semibold px-2 py-0.5 rounded-full " +
                      (t.type==="income" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700")}>
                      {t.type}
                    </span>
                  </td>
                  <td className={"px-4 py-3 text-right font-semibold " + (t.type==="income" ? "text-emerald-600" : "text-red-600")}>
                    {t.type==="income" ? "+" : "-"}{cur}{t.amount.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3 flex gap-2">
                    <button onClick={() => handleEdit(t)} className="text-blue-600 hover:underline text-xs">Edit</button>
                    <button onClick={() => handleDelete(t._id)} className="text-red-500 hover:underline text-xs">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-4 py-3 bg-gray-50 text-xs text-gray-400 text-right">{txns.length} transaction{txns.length !== 1 ? "s" : ""} this month</div>
        </div>
      )}
    </div>
  );
}
