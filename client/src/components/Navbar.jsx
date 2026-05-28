import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export default function Navbar() {
  const { user, logout } = useAuth();
  const loc = useLocation();

  const link = (to, label) => (
    <Link to={to} className={"px-3 py-2 rounded-md text-sm font-medium transition-colors " +
      (loc.pathname === to ? "bg-emerald-700 text-white" : "text-emerald-100 hover:bg-emerald-600")}>
      {label}
    </Link>
  );

  return (
    <nav className="bg-emerald-800 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">💰</span>
          <span className="text-white font-bold text-lg">SpendSmart</span>
        </Link>
        <div className="flex items-center gap-2">
          {link("/", "Dashboard")}
          {link("/transactions", "Transactions")}
          {link("/budget", "Budget")}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-emerald-200 text-sm hidden sm:block">👋 {user?.name?.split(" ")[0]}</span>
          <button onClick={() => { logout(); toast.success("Logged out!"); }}
            className="bg-red-500 hover:bg-red-600 text-white text-sm px-3 py-1.5 rounded-md">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
