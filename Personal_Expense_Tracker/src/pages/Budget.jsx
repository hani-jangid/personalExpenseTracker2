
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Wallet,
  TrendingDown,
  PiggyBank,
  AlertTriangle,
  CheckCircle
} from "lucide-react";

const API_URL = "http://localhost:8000/api/budget/";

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

  // Load budget from Django API
  useEffect(() => {
    async function loadBudget() {
      try {
        const response = await fetch(
          `${API_URL}?month=${monthKey}`,
          {
            credentials: "include"
          }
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

  // Calculate monthly expenses
  const monthlyExpenses = transactions
    .filter((t) => {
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

  // Save budget to Django API
  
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
      "http://localhost:8000/api/csrf/",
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

  const formatMoney = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(amount);

  return (
    <div className="page-content">
      <button
        onClick={() => navigate("/")}
        style={{
          border: "none",
          background: "transparent",
          color: "#4059d8",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          marginBottom: "20px"
        }}
      >
        <ArrowLeft size={18} /> Back to Dashboard
      </button>

      <div className="page-heading">
        <div>
          <div className="eyebrow">FINANCIAL PLANNING</div>
          <h1>Monthly Budget Tracker</h1>
          <p>Plan your spending and manage your money wisely.</p>
        </div>
      </div>

      <div
        style={{
          background: "white",
          padding: "25px",
          borderRadius: "16px",
          marginBottom: "22px",
          border: "1px solid #e8edf5"
        }}
      >
        <h2 style={{ marginTop: 0 }}>Set Your Monthly Budget</h2>

        <form
          onSubmit={saveBudget}
          style={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap"
          }}
        >
          <input
            type="number"
            min="1"
            step="1"
            value={inputBudget}
            onChange={(e) => setInputBudget(e.target.value)}
            placeholder="Enter budget (e.g. 10000)"
            required
            style={{
              flex: "1",
              minWidth: "200px",
              padding: "13px",
              border: "1px solid #dce2ec",
              borderRadius: "8px"
            }}
          />

          <button
            type="submit"
            disabled={saving || loading}
            style={{
              padding: "13px 22px",
              background: "#4059d8",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "600"
            }}
          >
            {saving ? "Saving..." : "Save Budget"}
          </button>
        </form>

        {loading && <p>Loading budget...</p>}

        {error && (
          <p style={{ color: "#dc4444" }}>{error}</p>
        )}

        {message && (
          <p style={{ color: "#16a36a" }}>{message}</p>
        )}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
          gap: "18px",
          marginBottom: "22px"
        }}
      >
        {[
          {
            title: "Monthly Budget",
            value: formatMoney(budget),
            icon: Wallet
          },
          {
            title: "Total Spent",
            value: formatMoney(monthlyExpenses),
            icon: TrendingDown
          },
          {
            title: "Remaining Budget",
            value: formatMoney(remaining),
            icon: PiggyBank
          }
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              style={{
                background: "white",
                padding: "22px",
                borderRadius: "14px",
                border: "1px solid #e8edf5"
              }}
            >
              <Icon size={25} color="#4059d8" />
              <p style={{ color: "#718096" }}>{item.title}</p>
              <h2 style={{ marginBottom: 0 }}>{item.value}</h2>
            </div>
          );
        })}
      </div>

      <div
        style={{
          background: "white",
          padding: "25px",
          borderRadius: "16px",
          border: "1px solid #e8edf5"
        }}
      >
        <h2>Budget Overview</h2>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: "22px",
            gap: "10px"
          }}
        >
          <strong>Monthly spending progress</strong>
          <strong>{percentage.toFixed(1)}%</strong>
        </div>

        <div
          style={{
            height: "14px",
            background: "#edf0f5",
            borderRadius: "20px",
            overflow: "hidden",
            marginTop: "12px"
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${progress}%`,
              background:
                percentage >= 100
                  ? "#dc4444"
                  : percentage >= 80
                  ? "#e5a12a"
                  : "#16a36a",
              transition: "width 0.3s"
            }}
          />
        </div>

        <div style={{ marginTop: "22px" }}>
          {budget === 0 ? (
            <p style={{ color: "#718096" }}>
              Set your monthly budget to start tracking your spending.
            </p>
          ) : percentage >= 100 ? (
            <p style={{ color: "#dc4444", fontWeight: "600" }}>
              <AlertTriangle size={18} /> Budget exceeded! You have spent
              {` ${formatMoney(monthlyExpenses - budget)}`} more than your budget.
            </p>
          ) : percentage >= 80 ? (
            <p style={{ color: "#c18418", fontWeight: "600" }}>
              <AlertTriangle size={18} /> Warning! You have used 80% or more
              of your monthly budget.
            </p>
          ) : (
            <p style={{ color: "#16a36a", fontWeight: "600" }}>
              <CheckCircle size={18} /> Great! You are within your monthly budget.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
