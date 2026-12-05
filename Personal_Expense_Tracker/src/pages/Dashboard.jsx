
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Wallet,
  TrendingUp,
  TrendingDown,
  ChartNoAxesColumnIncreasing,
  Sparkles
} from "lucide-react";

import StatCard from "../components/StatCard";
import TransactionTable from "../components/TransactionTable";

export default function Dashboard({ transactions, totals }) {
  const recent = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  const expenses = transactions.filter(
    (t) => t.type === "expense"
  );

  const grouped = expenses.reduce((acc, t) => {
    acc[t.category] =
      (acc[t.category] || 0) + Number(t.amount);
    return acc;
  }, {});

  const topCategories = Object.entries(grouped)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  const max = Math.max(
    ...topCategories.map((x) => x[1]),
    1
  );

  return (
    <div className="page-content dashboard-page">

      {/* Dashboard Header */}
      <div className="page-heading dashboard-heading">
        <div>
          <div className="eyebrow">
            <Sparkles size={14} />
            YOUR FINANCIAL OVERVIEW
          </div>

          <h1>Good day! 👋</h1>

          <p>
            Welcome to your financial dashboard.
            Here's what's happening with your money.
          </p>
        </div>

        <div className="heading-actions">
          <Link
            className="button button-primary dashboard-view-btn"
            to="/transactions"
          >
            View Transactions
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>

      {/* Financial Summary */}
      <div className="dashboard-section-label">
        <Wallet size={18} />
        <h2>Financial Summary</h2>
      </div>

      <div className="stats-grid dashboard-stats">
        <StatCard
          title="Total Income"
          value={totals.income}
          type="income"
          subtitle="Money you've received"
        />

        <StatCard
          title="Total Expenses"
          value={totals.expense}
          type="expense"
          subtitle="Money you've spent"
        />

        <StatCard
          title="Available Balance"
          value={totals.balance}
          type="balance"
          subtitle="Your current balance"
        />
      </div>

      {/* Main Dashboard Content */}
      <div className="content-grid dashboard-content-grid">

        {/* Recent Transactions */}
        <section className="panel recent-panel dashboard-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent Transactions</h2>
              <p>Your latest income and expenses</p>
            </div>

            <Link
              className="text-link"
              to="/transactions"
            >
              View all <ArrowRight size={15} />
            </Link>
          </div>

          <TransactionTable
            transactions={recent}
            compact
          />
        </section>

        {/* Category Spending */}
        <section className="panel category-panel dashboard-panel">
          <div className="panel-heading">
            <div>
              <h2>Spending by Category</h2>
              <p>Where your money goes</p>
            </div>

            <span className="panel-heading-icon">
              <ChartNoAxesColumnIncreasing size={20} />
            </span>
          </div>

          {topCategories.length ? (
            <div className="category-bars">
              {topCategories.map(([name, value]) => (
                <div className="bar-item" key={name}>
                  <div className="bar-label">
                    <strong>{name}</strong>

                    <span>
                      {new Intl.NumberFormat("en-IN", {
                        style: "currency",
                        currency: "INR",
                        maximumFractionDigits: 0
                      }).format(value)}
                    </span>
                  </div>

                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{
                        width: `${(value / max) * 100}%`
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="small-empty">
              Your expense categories will appear here.
            </div>
          )}
        </section>
      </div>

      {/* User Guidance */}
      <Link
        to="/budget"
        className="quick-tip dashboard-guidance"
        style={{
          display: "flex",
          textDecoration: "none",
          color: "inherit",
          cursor: "pointer"
        }}
      >
        <div className="tip-symbol">
          <Sparkles size={23} />
        </div>

        <div>
          <strong>Smart Money Management</strong>
          <p>
            Set your monthly budget and build better spending habits.
          </p>
        </div>

        <ArrowRight className="guidance-arrow" size={20} />
      </Link>

    </div>
  );
}
