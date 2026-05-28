import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("spendsmart_user");
    if (stored) {
      const parsed = JSON.parse(stored);
      setUser(parsed);
      axios.defaults.headers.common["Authorization"] = "Bearer " + parsed.token;
    }
    setLoading(false);
  }, []);

  const login = (data) => {
    localStorage.setItem("spendsmart_user", JSON.stringify(data));
    axios.defaults.headers.common["Authorization"] = "Bearer " + data.token;
    setUser(data);
  };

  const logout = () => {
    localStorage.removeItem("spendsmart_user");
    delete axios.defaults.headers.common["Authorization"];
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
