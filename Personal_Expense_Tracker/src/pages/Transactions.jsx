import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, SlidersHorizontal } from "lucide-react";
import TransactionTable from "../components/TransactionTable";
import { formatMoney } from "../components/StatCard";

export default function Transactions({transactions,setTransactions}) {
  const [search,setSearch]=useState(""); const [type,setType]=useState("all");
  const filtered=useMemo(()=>[...transactions].filter(t=>(type==="all"||t.type===type)&&`${t.title} ${t.category} ${t.description||""}`.toLowerCase().includes(search.toLowerCase())).sort((a,b)=>b.date.localeCompare(a.date)),[transactions,type,search]);
  const remove=id=>{if(window.confirm("Delete this transaction? This action cannot be undone."))setTransactions(prev=>prev.filter(t=>t.id!==id));};
  return <div className="page-content"><div className="page-heading"><div><div className="eyebrow">YOUR MONEY</div><h1>Transactions</h1><p>View and manage all your income and expenses.</p></div><div className="heading-actions"><Link className="button button-primary" to="/add-income"><Plus size={18}/> New transaction</Link></div></div>
    <div className="panel transactions-panel"><div className="toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search transactions..."/></div><div className="filter-control"><SlidersHorizontal size={16}/><select value={type} onChange={e=>setType(e.target.value)}><option value="all">All transactions</option><option value="income">Income only</option><option value="expense">Expenses only</option></select></div></div>
      <div className="results-line">Showing <strong>{filtered.length}</strong> of <strong>{transactions.length}</strong> transactions <span className="results-total">Net total: <strong>{formatMoney(filtered.reduce((s,t)=>s+(t.type==="income"?1:-1)*Number(t.amount),0))}</strong></span></div>
      <TransactionTable transactions={filtered} onDelete={remove}/>
    </div>
  </div>;
}