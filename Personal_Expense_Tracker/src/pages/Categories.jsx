
import { useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  Tags,
  Wallet,
  TrendingDown,
  Sparkles,
  ArrowRight
} from "lucide-react";

export default function Categories({
  categories,
  setCategories,
  categoryRecords,
  setCategoryRecords
}) {
  const [type, setType] = useState("expense");
  const [value, setValue] = useState("");
  const [editing, setEditing] = useState(null);
  const [editValue, setEditValue] = useState("");
  const [error, setError] = useState("");

  const add = async (e) => {
    e.preventDefault();

    const name = value.trim();

    if (!name) {
      setError("Category name is required.");
      return;
    }

    if (categories[type].some(c => c.toLowerCase() === name.toLowerCase())) {
      setError("This category already exists.");
      return;
    }

    try {
      const csrfResponse = await fetch(
        "http://localhost:8000/api/csrf/",
        { credentials: "include" }
      );

      const csrfData = await csrfResponse.json();

      if (!csrfResponse.ok) {
        throw new Error("Unable to get CSRF token.");
      }

      const response = await fetch(
        "http://localhost:8000/api/categories/",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "X-CSRFToken": csrfData.csrfToken
          },
          body: JSON.stringify({ type, name })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to add category.");
        return;
      }

      setCategories(p => ({
        ...p,
        [type]: [...p[type], data.name]
      }));

      setCategoryRecords(p => ({
        ...p,
        [type]: [...p[type], { id: data.id, name: data.name }]
      }));

      setValue("");
      setError("");

    } catch (error) {
      console.error("Add category error:", error);
      setError(error.message || "Unable to connect to server.");
    }
  };

  const startEdit = name => {
    setEditing(name);
    setEditValue(name);
    setError("");
  };

  const saveEdit = async (old) => {
    const name = editValue.trim();

    if (!name) {
      setError("Category name cannot be empty.");
      return;
    }

    if (
      name.toLowerCase() !== old.toLowerCase() &&
      categories[type].some(c => c.toLowerCase() === name.toLowerCase())
    ) {
      setError("This category already exists.");
      return;
    }

    const record = categoryRecords[type].find(c => c.name === old);

    if (!record) {
      setError("Category ID not found. Please refresh the page.");
      return;
    }

    try {
      const csrfResponse = await fetch(
        "http://localhost:8000/api/csrf/",
        { credentials: "include" }
      );

      const csrfData = await csrfResponse.json();

      if (!csrfResponse.ok) {
        throw new Error("Unable to get CSRF token.");
      }

      const response = await fetch(
        "http://localhost:8000/api/categories/",
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "X-CSRFToken": csrfData.csrfToken
          },
          body: JSON.stringify({
            id: record.id,
            name
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to update category.");
        return;
      }

      setCategories(p => ({
        ...p,
        [type]: p[type].map(c => c === old ? data.name : c)
      }));

      setCategoryRecords(p => ({
        ...p,
        [type]: p[type].map(c =>
          c.id === record.id ? { ...c, name: data.name } : c
        )
      }));

      setEditing(null);
      setError("");

    } catch (error) {
      console.error("Edit category error:", error);
      setError(error.message || "Unable to connect to server.");
    }
  };

  const remove = async (name) => {
    if (!window.confirm(
      `Delete "${name}" category? Existing transactions will keep their saved category text.`
    )) {
      return;
    }

    const record = categoryRecords[type].find(c => c.name === name);

    if (!record) {
      setError("Category ID not found. Please refresh the page.");
      return;
    }

    try {
      const csrfResponse = await fetch(
        "http://localhost:8000/api/csrf/",
        { credentials: "include" }
      );

      const csrfData = await csrfResponse.json();

      if (!csrfResponse.ok) {
        throw new Error("Unable to get CSRF token.");
      }

      const response = await fetch(
        "http://localhost:8000/api/categories/",
        {
          method: "DELETE",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "X-CSRFToken": csrfData.csrfToken
          },
          body: JSON.stringify({ id: record.id })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to delete category.");
        return;
      }

      setCategories(p => ({
        ...p,
        [type]: p[type].filter(c => c !== name)
      }));

      setCategoryRecords(p => ({
        ...p,
        [type]: p[type].filter(c => c.id !== record.id)
      }));

      setError("");

    } catch (error) {
      console.error("Delete category error:", error);
      setError(error.message || "Unable to connect to server.");
    }
  };

  return (
    <div className="page-content categories-page">

      <div className="page-heading">
        <div>
          <div className="eyebrow">
            <Sparkles size={14} />
            ORGANIZE YOUR FINANCES
          </div>
          <h1>Category Management</h1>
          <p>Create and organize categories for your transactions.</p>
        </div>
      </div>

      <div className="categories-summary">
        <div className="categories-summary-icon">
          <Tags size={25} />
        </div>
        <div>
          <span>TOTAL CATEGORIES</span>
          <h2>{categories.income.length + categories.expense.length}</h2>
          <p>Keep your financial records organized.</p>
        </div>
      </div>

      <div className="category-layout">

        <section className="panel category-manager premium-category-manager">

          <div className="panel-heading">
            <div>
              <h2>Manage Categories</h2>
              <p>Choose a category type to add, rename or delete.</p>
            </div>
            <span className="panel-heading-icon">
              <Tags size={19} />
            </span>
          </div>

          <div className="category-tabs premium-category-tabs">

            <button
              type="button"
              className={type === "expense" ? "selected" : ""}
              onClick={() => {
                setType("expense");
                setEditing(null);
                setError("");
              }}
            >
              <TrendingDown size={17} />
              Expense
              <span>{categories.expense.length}</span>
            </button>

            <button
              type="button"
              className={type === "income" ? "selected" : ""}
              onClick={() => {
                setType("income");
                setEditing(null);
                setError("");
              }}
            >
              <Wallet size={17} />
              Income
              <span>{categories.income.length}</span>
            </button>

          </div>

          <form className="add-category-form premium-add-category" onSubmit={add}>
            <label className="field">
              <span>New {type} category</span>
              <input
                value={value}
                onChange={e => setValue(e.target.value)}
                placeholder={`Enter ${type} category name`}
              />
            </label>

            <button className="button button-primary" type="submit">
              <Plus size={17} />
              Add Category
            </button>
          </form>

          {error && (
            <div className="form-error category-error">
              {error}
            </div>
          )}

          <div className="category-list-heading premium-list-heading">
            <strong>
              {type === "income" ? "Income" : "Expense"} Categories
            </strong>
            <span>{categories[type].length} total</span>
          </div>

          <div className="managed-list premium-managed-list">

            {categories[type].length === 0 ? (
              <div className="category-empty">
                <Tags size={28} />
                <strong>No categories found</strong>
                <p>Add your first {type} category above.</p>
              </div>
            ) : (
              categories[type].map((name, index) => (
                <div className="managed-category premium-managed-category" key={name}>

                  <div className="managed-category-info">
                    <span
                      className={`category-dot ${type}`}
                    />
                    {editing === name ? (
                      <input
                        className="inline-edit"
                        value={editValue}
                        onChange={e => setEditValue(e.target.value)}
                        autoFocus
                      />
                    ) : (
                      <strong>{name}</strong>
                    )}
                  </div>

                  <div className="row-actions">
                    {editing === name ? (
                      <>
                        <button
                          type="button"
                          className="icon-button success"
                          title="Save"
                          onClick={() => saveEdit(name)}
                        >
                          <Check size={16} />
                        </button>

                        <button
                          type="button"
                          className="icon-button"
                          title="Cancel"
                          onClick={() => {
                            setEditing(null);
                            setError("");
                          }}
                        >
                          <X size={16} />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="icon-button"
                          title="Rename"
                          onClick={() => startEdit(name)}
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          type="button"
                          className="icon-button danger"
                          title="Delete"
                          onClick={() => remove(name)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </>
                    )}
                  </div>

                </div>
              ))
            )}

          </div>
        </section>

        <aside className="category-help premium-category-help">

          <div className="help-icon">
            <Sparkles size={23} />
          </div>

          <span className="category-help-label">SMART ORGANIZATION</span>

          <h3>Keep Things Organized</h3>

          <p>
            Categories help you understand where your money comes from
            and where it goes. Organize your transactions for better
            financial insights.
          </p>

          <div className="help-example">
            <span className="example-dot green" />
            <span>Income</span>
            <small>Salary, Freelance, Gift</small>
          </div>

          <div className="help-example">
            <span className="example-dot orange" />
            <span>Expenses</span>
            <small>Food, Bills, Transport</small>
          </div>

          <div className="category-help-tip">
            <ArrowRight size={17} />
            <span>Use clear category names to make reports easier to understand.</span>
          </div>

        </aside>

      </div>
    </div>
  );
}
