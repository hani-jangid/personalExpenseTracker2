
import {
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  TrendingUp,
  TrendingDown
} from "lucide-react";

export default function StatCard({ title, value, type, subtitle }) {
  const Icon =
    type === "income"
      ? ArrowDownLeft
      : type === "expense"
      ? ArrowUpRight
      : Wallet;

  const TrendIcon =
    type === "income"
      ? TrendingUp
      : type === "expense"
      ? TrendingDown
      : Wallet;

  return (
    <div className={`stat-card ${type} premium-stat-card`}>
      <div className="stat-top">
        <span>{title}</span>
        <span className="stat-icon">
          <Icon size={21} />
        </span>
      </div>

      <div className="stat-value">
        {formatMoney(value)}
      </div>

      <div className="stat-subtitle">
        <TrendIcon size={14} />
        {subtitle}
      </div>
    </div>
  );
}

export function formatMoney(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(Number(value) || 0);
}
