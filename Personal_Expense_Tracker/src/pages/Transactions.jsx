import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Search,
  SlidersHorizontal
} from "lucide-react";
import TransactionTable from "../components/TransactionTable";
import { formatMoney } from "../components/StatCard";
import API_BASE_URL from "../api";

export default function Transactions({transactions,setTransactions}) {
  const [search,setSearch]=useState(""); const [type,setType]=useState("all");
  const filtered=useMemo(()=>[...transactions].filter(t=>(type==="all"||t.type===type)&&`${t.title} ${t.category} ${t.description||""}`.toLowerCase().includes(search.toLowerCase())).sort((a,b)=>b.date.localeCompare(a.date)),[transactions,type,search]);
  
const remove = async (id) => {
  if (!window.confirm("Delete this transaction? This action cannot be undone.")) {
    return;
  }

  try {
    // Get fresh CSRF token
    const csrfResponse = await fetch(
      `${API_BASE_URL}/api/csrf/`,
      { credentials: "include" }
    );

    const csrfData = await csrfResponse.json();

    if (!csrfResponse.ok) {
      throw new Error("Unable to get CSRF token.");
    }

    // Delete transaction from database
    const response = await fetch(
      `${API_BASE_URL}/api/transactions/`,
      {
        method: "DELETE",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": csrfData.csrfToken
        },
        body: JSON.stringify({ id })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Unable to delete transaction.");
    }

    setTransactions(prev =>
      prev.filter(t => String(t.id) !== String(id))
    );

  } catch (error) {
    alert(error.message);
  }
};

  return <div className="page-content"><div className="page-heading"><div><div className="eyebrow">YOUR MONEY</div><h1>Transactions</h1><p>View and manage all your income and expenses.</p></div><div className="heading-actions transaction-actions">
  <Link className="button button-light" to="/add-income">
    <ArrowDownLeft size={18} />
    Add Income
  </Link>

  <Link className="button button-primary" to="/add-expense">
    <ArrowUpRight size={18} />
    Add Expense
  </Link>
</div></div>
    <div className="panel transactions-panel"><div className="toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search transactions..."/></div><div className="filter-control"><SlidersHorizontal size={16}/><select value={type} onChange={e=>setType(e.target.value)}><option value="all">All transactions</option><option value="income">Income only</option><option value="expense">Expenses only</option></select></div></div>
      <div className="results-line">Showing <strong>{filtered.length}</strong> of <strong>{transactions.length}</strong> transactions <span className="results-total">Net total: <strong>{formatMoney(filtered.reduce((s,t)=>s+(t.type==="income"?1:-1)*Number(t.amount),0))}</strong></span></div>
      <TransactionTable transactions={filtered} onDelete={remove}/>
    </div>
  </div>;
}