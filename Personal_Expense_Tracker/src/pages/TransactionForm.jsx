
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  Wallet,
  CalendarDays,
  Tag,
  FileText,
  IndianRupee,
  Sparkles
} from "lucide-react";

import API_BASE_URL from "../api";

export default function TransactionForm({
  type: fixedType,
  categories,
  setTransactions,
  transactions = []
}) {
  const { id } = useParams();
  const navigate = useNavigate();
  const editing = Boolean(id);
  const today = new Date().toLocaleDateString("en-CA");

  const existing = editing
    ? transactions.find(t => String(t.id) === id)
    : null;

  const [form, setForm] = useState({
    type: fixedType || "expense",
    title: "",
    amount: "",
    category: "",
    date: new Date().toISOString().slice(0, 10),
    description: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (existing) {
      setForm({
        ...existing,
        amount: String(existing.amount)
      });
    } else if (fixedType) {
      setForm(f => ({
        ...f,
        type: fixedType,
        category: categories[fixedType]?.[0] || ""
      }));
    }
  }, [id, existing?.id, fixedType, categories]);

  const available = categories[form.type] || [];

  const change = e => {
    const { name, value } = e.target;

    setForm(f => ({
      ...f,
      [name]: value,
      ...(name === "type"
        ? { category: categories[value]?.[0] || "" }
        : {})
    }));
  };

  const submit = async e => {
    e.preventDefault();
    setError("");

    if (
      !form.title.trim() ||
      !form.amount ||
      Number(form.amount) <= 0 ||
      !form.date ||
      !form.category
    ) {
      setError(
        "Please complete all required fields and enter an amount greater than zero."
      );
      return;
    }

    const record = {
      type: form.type,
      title: form.title.trim(),
      amount: Number(form.amount),
      category: form.category,
      date: form.date,
      description: form.description.trim()
    };

    setLoading(true);

    try {
      const csrfResponse = await fetch(
        `${API_BASE_URL}/api/csrf/`,
        { credentials: "include" }
      );

      const csrfData = await csrfResponse.json();

      if (!csrfResponse.ok) {
        throw new Error("Unable to get CSRF token.");
      }

      const response = await fetch(
        `${API_BASE_URL}/api/transactions/`,
        {
          method: editing ? "PUT" : "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "X-CSRFToken": csrfData.csrfToken
          },
          body: JSON.stringify(
            editing
              ? { ...record, id: Number(id) }
              : record
          )
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to save transaction.");
      }

      if (editing) {
        setTransactions(prev =>
          prev.map(t =>
            String(t.id) === id
              ? { ...record, id: Number(id) }
              : t
          )
        );
      } else {
        setTransactions(prev => [
          { ...record, id: data.id },
          ...prev
        ]);
      }

      navigate("/transactions");

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (editing && !existing) {
    return (
      <div className="panel not-found">
        <h2>Transaction not found</h2>
        <Link to="/transactions" className="text-link">
          Back to transactions
        </Link>
      </div>
    );
  }

  return (
    <div className="page-content form-page premium-form-page">

      <div className="page-heading">
        <div>
          <Link to="/transactions" className="back-link">
            <ArrowLeft size={16} />
            Back to transactions
          </Link>

          <div className="eyebrow">
            <Sparkles size={14} />
            {editing ? "UPDATE RECORD" : "MANAGE YOUR MONEY"}
          </div>

          <h1>
            {editing
              ? "Edit transaction"
              : fixedType === "income"
                ? "Add Income"
                : "Add Expense"}
          </h1>

          <p>
            {editing
              ? "Update your transaction details."
              : "Record your financial activity and stay in control."}
          </p>
        </div>
      </div>

      <form
        className="panel form-panel premium-form-panel"
        onSubmit={submit}
      >

        <div className="premium-form-banner">
          <div className="premium-form-banner-icon">
            <Wallet size={25} />
          </div>

          <div>
            <strong>Transaction Details</strong>
            <p>Enter accurate details for better financial tracking.</p>
          </div>
        </div>

        <div className="form-section-title">
          <span className="section-number">01</span>
          <div>
            <h2>Basic Information</h2>
            <p>Fill in the information about this transaction.</p>
          </div>
        </div>

        <div className="form-grid">

          <label className="field full">
            <span>Transaction Type <b>*</b></span>
            <select
              name="type"
              value={form.type}
              onChange={change}
              disabled={Boolean(fixedType) && !editing}
            >
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </label>

          <label className="field full">
            <span>
              <FileText size={15} /> Transaction Title <b>*</b>
            </span>
            <input
              name="title"
              value={form.title}
              onChange={change}
              placeholder="e.g. Monthly salary, Grocery shopping"
              required
            />
          </label>

          <label className="field">
            <span>
              <IndianRupee size={15} /> Amount <b>*</b>
            </span>
            <div className="amount-input">
              <span>₹</span>
              <input
                name="amount"
                type="number"
                min="0.01"
                step="0.01"
                value={form.amount}
                onChange={change}
                placeholder="0.00"
                required
              />
            </div>
          </label>

          <label className="field">
            <span>
              <Tag size={15} /> Category <b>*</b>
            </span>
            <select
              name="category"
              value={form.category}
              onChange={change}
              required
            >
              <option value="">Select category</option>
              {available.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>

          <label className="field full">
            <span>
              <CalendarDays size={15} /> Transaction Date <b>*</b>
            </span>
            <input
              type="date"
              name="date"
              value={form.date}
              max={today}
              onChange={change}
              required
            />
          </label>

          <label className="field full">
            <span>
              <FileText size={15} /> Description
              <small>(Optional)</small>
            </span>
            <textarea
              name="description"
              value={form.description}
              onChange={change}
              placeholder="Add a note about this transaction..."
              rows="3"
            />
          </label>

        </div>

        {error && (
          <div className="form-error">{error}</div>
        )}

        <div className="form-actions">
          <Link to="/transactions" className="button button-light">
            Cancel
          </Link>

          <button
            className="button button-primary"
            type="submit"
            disabled={loading}
          >
            <Save size={17} />
            {loading
              ? "Saving..."
              : editing
                ? "Save Changes"
                : "Save Transaction"}
          </button>
        </div>

      </form>
    </div>
  );
}
