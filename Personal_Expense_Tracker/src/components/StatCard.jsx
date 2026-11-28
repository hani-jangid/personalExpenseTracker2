import { ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react";
export default function StatCard({title,value,type,subtitle}) {
  const Icon = type === "income" ? ArrowDownLeft : type === "expense" ? ArrowUpRight : Wallet;
  return <div className={`stat-card ${type}`}><div className="stat-top"><span>{title}</span><span className="stat-icon"><Icon size={19}/></span></div><div className="stat-value">{formatMoney(value)}</div><div className="stat-subtitle">{subtitle}</div></div>;
}
export function formatMoney(value) { return new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:2}).format(Number(value)||0); }