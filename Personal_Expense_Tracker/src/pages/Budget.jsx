
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Wallet,
  TrendingDown,
  PiggyBank,
  AlertTriangle,
  CheckCircle,
  Target,
  Sparkles,
  IndianRupee
} from "lucide-react";

import API_BASE_URL from "../api";

const API_URL = `${API_BASE_URL}/api/budget/`;

export default function Budget({ transactions }) {
  const navigate = useNavigate();
  const now = new Date();

  const monthKey = `${now.getFullYear()}-${String(
    now.getMonth() + 1
  ).padStart(2, "0")}`;

  const [budget, setBudget] = useState(0);
  const [inputBudget, setInputBudget] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadBudget() {
      try {
        const response = await fetch(
          `${API_URL}?month=${monthKey}`,
          { credentials: "include" }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load budget.");
        }

        const amount = Number(data.amount) || 0;
        setBudget(amount);
        setInputBudget(amount ? String(amount) : "");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadBudget();
  }, [monthKey]);

  const monthlyExpenses = transactions
    .filter(t => {
      const date = new Date(`${t.date}T00:00:00`);

      return (
        t.type === "expense" &&
        date.getFullYear() === now.getFullYear() &&
        date.getMonth() === now.getMonth()
      );
    })
    .reduce((total, t) => total + Number(t.amount), 0);

  const remaining = budget - monthlyExpenses;

  const percentage =
    budget > 0 ? (monthlyExpenses / budget) * 100 : 0;

  const progress = Math.min(percentage, 100);

  async function saveBudget(e) {
    e.preventDefault();

    const value = Number(inputBudget);

    if (!Number.isFinite(value) || value <= 0) {
      setError("Please enter a valid budget amount.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const csrfResponse = await fetch(
        `${API_BASE_URL}/api/csrf/`,
        { credentials: "include" }
      );

      const csrfData = await csrfResponse.json();

      if (!csrfResponse.ok) {
        throw new Error("Unable to get CSRF token.");
      }

      const response = await fetch(API_URL, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": csrfData.csrfToken
        },
        body: JSON.stringify({
          month: monthKey,
          amount: value
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to save budget.");
      }

      setBudget(Number(data.amount));
      setMessage("Budget saved successfully!");

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const formatMoney = amount =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(amount);

  const monthName = now.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric"
  });

  return (
    <div className="page-content budget-page">

      <button
        className="budget-back"
        onClick={() => navigate("/")}
      >
        <ArrowLeft size={17} />
        Back to Dashboard
      </button>

      <div className="page-heading budget-heading">
        <div>
          <div className="eyebrow">
            <Sparkles size={14} />
            FINANCIAL PLANNING
          </div>

          <h1>Monthly Budget Tracker</h1>
          <p>Plan your spending and manage your money wisely.</p>
        </div>

        <span className="budget-month">
          <Target size={16} />
          {monthName}
        </span>
      </div>

      <div className="budget-layout">

        <section className="panel budget-setting-panel">
          <div className="budget-card-heading">
            <div className="budget-heading-icon">
              <Wallet size={22} />
            </div>

            <div>
              <h2>Set Your Monthly Budget</h2>
              <p>Choose your spending limit for this month.</p>
            </div>
          </div>

          <form onSubmit={saveBudget} className="budget-form">
            <label className="budget-input-label">
              Monthly Budget Amount
            </label>

            <div className="budget-input-box">
              <IndianRupee size={19} />
              <input
                type="number"
                min="1"
                step="1"
                value={inputBudget}
                onChange={e => setInputBudget(e.target.value)}
                placeholder="Enter budget amount"
                required
              />
            </div>

            <button
              type="submit"
              className="button button-primary budget-save-btn"
              disabled={saving || loading}
            >
              {saving ? "Saving..." : "Save Monthly Budget"}
            </button>
          </form>

          {loading && <p className="budget-loading">Loading budget...</p>}
          {error && <p className="budget-error">{error}</p>}
          {message && <p className="budget-success">{message}</p>}
        </section>

        <section className="budget-highlight">
          <div className="budget-highlight-icon">
            <PiggyBank size={28} />
          </div>

          <span>YOUR SAVING POTENTIAL</span>

          <h2>{formatMoney(Math.max(remaining, 0))}</h2>

          <p>
            {remaining >= 0
              ? "Amount remaining from your monthly budget."
              : "Your spending has exceeded your monthly budget."}
          </p>
        </section>

      </div>

      <div className="budget-stats-grid">

        <div className="budget-stat-card">
          <span className="budget-stat-icon blue">
            <Wallet size={21} />
          </span>
          <p>Monthly Budget</p>
          <h2>{formatMoney(budget)}</h2>
          <small>Your spending limit</small>
        </div>

        <div className="budget-stat-card">
          <span className="budget-stat-icon red">
            <TrendingDown size={21} />
          </span>
          <p>Total Spent</p>
          <h2>{formatMoney(monthlyExpenses)}</h2>
          <small>Your monthly expenses</small>
        </div>

        <div className="budget-stat-card">
          <span className="budget-stat-icon green">
            <PiggyBank size={21} />
          </span>
          <p>Remaining Budget</p>
          <h2>{formatMoney(remaining)}</h2>
          <small>
            {remaining >= 0 ? "Available to spend" : "Amount over budget"}
          </small>
        </div>

      </div>

      <section className="panel budget-overview">

        <div className="budget-overview-heading">
          <div>
            <h2>Budget Overview</h2>
            <p>Track your monthly spending progress.</p>
          </div>

          <span className="budget-percentage">
            {percentage.toFixed(1)}%
          </span>
        </div>

        <div className="budget-progress-labels">
          <strong>Monthly spending progress</strong>
          <span>{formatMoney(monthlyExpenses)} / {formatMoney(budget)}</span>
        </div>

        <div className="budget-progress-track">
          <div
            className={`budget-progress-fill ${
              percentage >= 100
                ? "exceeded"
                : percentage >= 80
                  ? "warning"
                  : "healthy"
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className={`budget-status ${
          budget === 0
            ? "neutral"
            : percentage >= 100
              ? "danger"
              : percentage >= 80
                ? "warning"
                : "success"
        }`}>
          {budget === 0 ? (
            <>
              <Wallet size={19} />
              Set your monthly budget to start tracking your spending.
            </>
          ) : percentage >= 100 ? (
            <>
              <AlertTriangle size={19} />
              Budget exceeded! You have spent {formatMoney(monthlyExpenses - budget)} more than your budget.
            </>
          ) : percentage >= 80 ? (
            <>
              <AlertTriangle size={19} />
              Warning! You have used 80% or more of your monthly budget.
            </>
          ) : (
            <>
              <CheckCircle size={19} />
              Great! You are within your monthly budget.
            </>
          )}
        </div>

      </section>

    </div>
  );
}
