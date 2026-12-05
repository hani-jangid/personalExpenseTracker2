import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { NavLink, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, ArrowDownLeft, ArrowUpRight, ReceiptText, Tags, Wallet, Menu, X, UserCircle, BarChart3 } from "lucide-react";

const Dashboard = lazy(() => import("./pages/Dashboard"));
const Transactions = lazy(() => import("./pages/Transactions"));
const TransactionForm = lazy(() => import("./pages/TransactionForm"));
const Categories = lazy(() => import("./pages/Categories"));
const Auth = lazy(() => import("./pages/Auth"));
const UserGuide = lazy(() => import("./pages/UserGuide"));
const Budget = lazy(() => import("./pages/Budget"));
const Reports = lazy(() => import("./pages/Reports"));
const Welcome = lazy(() => import("./pages/Welcome"));



const initialTransactions = [
  { id: 1, type: "income", title: "Monthly salary", amount: 35000, category: "Salary", date: "2026-11-01", description: "November salary" },
  { id: 2, type: "expense", title: "Groceries", amount: 2450, category: "Food", date: "2026-11-04", description: "Weekly groceries" },
  { id: 3, type: "expense", title: "Electricity bill", amount: 1200, category: "Bills", date: "2026-11-08", description: "Monthly electricity bill" },
  { id: 4, type: "income", title: "Freelance work", amount: 5000, category: "Freelance", date: "2026-11-12", description: "Website project" }
];
const defaultCategories = {
  income: ["Salary", "Freelance", "Business", "Gift", "Other"],
  expense: ["Food", "Transport", "Shopping", "Bills", "Health", "Education", "Entertainment", "Other"]
};

function readStorage(key, fallback) {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
  catch { return fallback; }
}

export default function App() {
  const [transactions, setTransactions] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [categories, setCategories] = useState(defaultCategories);
  const [categoryRecords, setCategoryRecords] = useState({
    income: [],
    expense: []
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      const csrfResponse = await fetch("http://localhost:8000/api/csrf/", {
        credentials: "include"
      });

      const csrfData = await csrfResponse.json();

      const response = await fetch("http://localhost:8000/api/logout/", {
        method: "POST",
        credentials: "include",
        headers: {
          "X-CSRFToken": csrfData.csrfToken
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Logout failed.");
      }

      window.dispatchEvent(new Event("auth-changed"));
      setIsAuthenticated(false);
      setTransactions([]);
      navigate("/", { replace: true });

    } catch (error) {
      alert(error.message);
    }
  };

  useEffect(() => {
  const loadTransactions = async () => {
    try {
      const response = await fetch(
        "http://localhost:8000/api/transactions/",
        { credentials: "include" }
      );

      if (response.status === 401) {
        setTransactions([]);
        setIsAuthenticated(false);
        setAuthChecking(false);
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to fetch transactions");
      }

      const data = await response.json();
      setTransactions(data);
      setIsAuthenticated(true);
      setAuthChecking(false);
    } catch (error) {
      console.error("Transaction loading error:", error);
      setAuthChecking(false);
    }
  };

  const handleAuthChanged = () => {
    setAuthChecking(true);
    loadTransactions();
  };

  loadTransactions();

  window.addEventListener("auth-changed", handleAuthChanged);

  return () => {
    window.removeEventListener("auth-changed", handleAuthChanged);
  };


}, []);
  useEffect(() => {
  const loadCategories = async () => {
    try {
      const response = await fetch(
        "http://localhost:8000/api/categories/",
        { credentials: "include" }
      );

      if (response.status === 401) {
        setCategories(defaultCategories);
        setCategoryRecords({ income: [], expense: [] });
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to fetch categories");
      }

      const data = await response.json();
      setCategories({
        income: data.income.map(c => c.name),
        expense: data.expense.map(c => c.name)
      });

      setCategoryRecords(data);

    } catch (error) {
      console.error("Category loading error:", error);
    }
  };

  loadCategories();

  window.addEventListener("auth-changed", loadCategories);

  return () => {
    window.removeEventListener("auth-changed", loadCategories);
  };
}, []);


  useEffect(() => setMobileOpen(false), [location.pathname]);

  const totals = useMemo(() => {
    const income = transactions.filter(t => t.type === "income").reduce((s, t) => s + Number(t.amount), 0);
    const expense = transactions.filter(t => t.type === "expense").reduce((s, t) => s + Number(t.amount), 0);
    return { income, expense, balance: income - expense };
  }, [transactions]);

  const navItems = [
    { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/transactions", label: "Transactions", icon: ReceiptText },
    { to: "/add-income", label: "Add income", icon: ArrowDownLeft },
    { to: "/add-expense", label: "Add expense", icon: ArrowUpRight },
    { to: "/categories", label: "Categories", icon: Tags },
    { to: "/reports", label: "Reports", icon: BarChart3 }
  ];

  if (authChecking) {
    return <div style={{ textAlign: "center", padding: "100px" }}>
      Loading PennyWise...
    </div>;
  }

  if (!isAuthenticated) {
    return (
      <Suspense fallback={
        <div style={{ textAlign: "center", padding: "100px" }}>
          Loading PennyWise...
        </div>
      }>
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route path="/account" element={<Auth />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    );
  }

  return <div className="app-shell">
    {mobileOpen && <button className="mobile-backdrop" aria-label="Close menu" onClick={() => setMobileOpen(false)} />}
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      
<div className="brand">
  <NavLink
    to="/"
    onClick={() => setMobileOpen(false)}
    style={{
      display: "flex",
      alignItems: "center",
      gap: "10px",
      textDecoration: "none",
      color: "inherit",
      cursor: "pointer"
    }}
  >
    <div className="brand-icon">
      <Wallet size={21}/>
    </div>

    <div>
      <strong>PennyWise</strong>
      <small>PERSONAL FINANCE</small>
    </div>
  </NavLink>

  <button
    className="close-menu"
    onClick={() => setMobileOpen(false)}
  >
    <X/>
  </button>
</div>

      <div className="nav-caption">WORKSPACE</div>
      <nav>{navItems.map(({to,label,icon:Icon,end}) => <NavLink key={to} to={to} end={end} className={({isActive}) => `nav-link ${isActive ? "active" : ""}`}><Icon size={19}/><span>{label}</span></NavLink>)}</nav>
      <NavLink
        to="/guide"
        className="sidebar-note"
        style={{
          display: "block",
          textDecoration: "none",
          color: "inherit",
          cursor: "pointer"
        }}
      >
  <div className="note-icon"><Wallet size={18}/></div>
  <strong>User Guidance</strong>
  <p>Track every rupee. Make better decisions.</p>
</NavLink>
      <NavLink to="/account" className="sidebar-footer">
  <span className="avatar">U</span>
  <div>
    <strong>My Account</strong>
    <small>Personal workspace</small>
  </div>
  <UserCircle size={20} />
</NavLink>

<button
  onClick={handleLogout}
  style={{
    width: "100%",
    padding: "12px",
    marginTop: "10px",
    border: "none",
    borderRadius: "8px",
    background: "#fee2e2",
    color: "#b91c1c",
    fontWeight: "600",
    cursor: "pointer"
  }}
>
  Logout
</button> 

    </aside>
    <main className="main-area">
      <header className="topbar"><button className="menu-button" onClick={() => setMobileOpen(true)}><Menu/></button><div className="breadcrumb">Workspace <span>/</span> <strong>{navItems.find(n => n.to === location.pathname)?.label || (location.pathname.startsWith("/edit") ? "Edit transaction" : "Overview")}</strong></div><div className="topbar-right"><span className="today-label">{new Date().toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short",year:"numeric"})}</span><NavLink
  to="/account"
  className="avatar"
  aria-label="My Account"
  title="My Account"
  style={{
    textDecoration: "none",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer"
  }}
>
  U
</NavLink></div></header>
      <div className="page-container">

        <Suspense fallback={
          <div style={{ textAlign: "center", padding: "80px" }}>
            Loading PennyWise...
          </div>
        }>
        
        <Routes>
          <Route path="/" element={<Dashboard transactions={transactions} totals={totals} />} />

          <Route path="/transactions" element={<Transactions transactions={transactions} setTransactions={setTransactions} />} />

          <Route path="/add-income" element={<TransactionForm type="income" categories={categories} setTransactions={setTransactions} />} />

          <Route path="/add-expense" element={<TransactionForm type="expense" categories={categories} setTransactions={setTransactions} />} />

          <Route path="/edit/:id" element={<TransactionForm categories={categories} transactions={transactions} setTransactions={setTransactions} />} />

          <Route
            path="/categories"
            element={
              <Categories
                categories={categories}
                setCategories={setCategories}
                categoryRecords={categoryRecords}
                setCategoryRecords={setCategoryRecords}
              />
            }
          />

          <Route path="/account" element={<Auth />} />

          <Route path="/guide" element={<UserGuide />} />

          <Route path="/budget" element={<Budget transactions={transactions} />} />

          <Route path="*" element={<Navigate to="/" replace />} />

          <Route
            path="/reports"
            element={<Reports transactions={transactions} />}
          />
        </Routes>
        </Suspense>
      </div>
      <footer className="app-footer">Personal Expense Tracker <span>•</span> Your finances, made simple</footer>
    </main>
  </div>;
}