import { Link } from "react-router-dom";
import { ArrowDownLeft, ArrowUpRight, Plus, ArrowRight, ChartNoAxesColumnIncreasing } from "lucide-react";
import StatCard from "../components/StatCard";
import TransactionTable from "../components/TransactionTable";

export default function Dashboard({transactions,totals}) {
  const recent = [...transactions].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);
  const expenses = transactions.filter(t=>t.type==="expense");
  const grouped = expenses.reduce((acc,t)=>{acc[t.category]=(acc[t.category]||0)+Number(t.amount);return acc;},{});
  const topCategories = Object.entries(grouped).sort((a,b)=>b[1]-a[1]).slice(0,4);
  const max = Math.max(...topCategories.map(x=>x[1]),1);
  return <div className="page-content">
    <div className="page-heading"><div><div className="eyebrow">OVERVIEW</div><h1>Good day! 👋</h1><p>Here's what's happening with your money.</p></div><div className="heading-actions"><Link className="button button-light" to="/add-expense"><ArrowUpRight size={17}/> Add expense</Link><Link className="button button-primary" to="/add-income"><Plus size={18}/> Add income</Link></div></div>
    <div className="stats-grid"><StatCard title="Total income" value={totals.income} type="income" subtitle="Money you've received"/><StatCard title="Total expenses" value={totals.expense} type="expense" subtitle="Money you've spent"/><StatCard title="Available balance" value={totals.balance} type="balance" subtitle="Your current balance"/></div>
    <div className="content-grid">
      <section className="panel recent-panel"><div className="panel-heading"><div><h2>Recent transactions</h2><p>Your latest income and expenses</p></div><Link className="text-link" to="/transactions">View all <ArrowRight size={15}/></Link></div><TransactionTable transactions={recent} compact/></section>
      <section className="panel category-panel"><div className="panel-heading"><div><h2>Spending by category</h2><p>Where your money goes</p></div><span className="panel-heading-icon"><ChartNoAxesColumnIncreasing size={18}/></span></div>
        {topCategories.length ? <div className="category-bars">{topCategories.map(([name,value])=><div className="bar-item" key={name}><div className="bar-label"><strong>{name}</strong><span>{new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(value)}</span></div><div className="bar-track"><div className="bar-fill" style={{width:`${value/max*100}%`}}/></div></div>)}</div> : <div className="small-empty">Your expense categories will appear here.</div>}
      </section>
    </div>
    <<Link
  to="/budget"
  className="quick-tip"
  style={{
    display: "flex",
    textDecoration: "none",
    color: "inherit",
    cursor: "pointer"
  }}
>
  <div className="tip-symbol">✦</div>
  <div>
    <strong>A little tracking goes a long way</strong>
    <p>
      Set your monthly budget and track your spending habits.
    </p>
  </div>
</Link>
  </div>;
}