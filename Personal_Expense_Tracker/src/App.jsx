import { useEffect, useMemo, useState } from "react";
import { NavLink, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { LayoutDashboard, ArrowDownLeft, ArrowUpRight, ReceiptText, Tags, Wallet, Menu, X, UserCircle } from "lucide-react";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import TransactionForm from "./pages/TransactionForm";
import Categories from "./pages/Categories";
import Auth from "./pages/Auth";
import UserGuide from "./pages/UserGuide";
import Budget from "./pages/Budget";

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
  const [categories, setCategories] = useState(defaultCategories);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
  const loadTransactions = async () => {
    try {
      const response = await fetch(
        "http://localhost:8000/api/transactions/",
        { credentials: "include" }
      );

      if (response.status === 401) {
        setTransactions([]);
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to fetch transactions");
      }

      const data = await response.json();
      setTransactions(data);
    } catch (error) {
      console.error("Transaction loading error:", error);
    }
  };

  loadTransactions();

  window.addEventListener("auth-changed", loadTransactions);

  return () => {
    window.removeEventListener("auth-changed", loadTransactions);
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
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to fetch categories");
      }

      const data = await response.json();
      setCategories({
        income: data.income,
        expense: data.expense
      });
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
    { to: "/categories", label: "Categories", icon: Tags }
  ];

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
  <strong>Stay on top of money</strong>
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
        
        <Routes>
          <Route path="/" element={<Dashboard transactions={transactions} totals={totals} />} />

          <Route path="/transactions" element={<Transactions transactions={transactions} setTransactions={setTransactions} />} />

          <Route path="/add-income" element={<TransactionForm type="income" categories={categories} setTransactions={setTransactions} />} />

          <Route path="/add-expense" element={<TransactionForm type="expense" categories={categories} setTransactions={setTransactions} />} />

          <Route path="/edit/:id" element={<TransactionForm categories={categories} transactions={transactions} setTransactions={setTransactions} />} />

          <Route path="/categories" element={<Categories categories={categories} setCategories={setCategories} />} />

          <Route path="/account" element={<Auth />} />

          <Route path="/guide" element={<UserGuide />} />

          <Route path="/budget" element={<Budget transactions={transactions} />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

      </div>
      <footer className="app-footer">Personal Expense Tracker <span>•</span> Your finances, made simple</footer>
    </main>
  </div>;
}