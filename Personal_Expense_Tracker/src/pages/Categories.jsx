import { useState } from "react";
import { Plus, Pencil, Trash2, X, Check, Tags } from "lucide-react";

export default function Categories({
  categories,
  setCategories,
  categoryRecords,
  setCategoryRecords
}) {
  const [type,setType]=useState("expense"); const [value,setValue]=useState(""); const [editing,setEditing]=useState(null); const [editValue,setEditValue]=useState(""); const [error,setError]=useState("");
  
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

      const response = await fetch(
        "http://localhost:8000/api/categories/",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "X-CSRFToken": csrfData.csrfToken
          },
          body: JSON.stringify({
            type: type,
            name: name
          })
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
        [type]: [
          ...p[type],
          { id: data.id, name: data.name }
        ]
      }));

      setValue("");
      setError("");

    } catch (error) {
      console.error("Add category error:", error);
      setError("Unable to connect to server.");
    }
  };

  const startEdit=name=>{setEditing(name);setEditValue(name);setError("");};
  
  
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
            name: name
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
      setError("Unable to connect to server.");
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

      const response = await fetch(
        "http://localhost:8000/api/categories/",
        {
          method: "DELETE",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "X-CSRFToken": csrfData.csrfToken
          },
          body: JSON.stringify({
            id: record.id
          })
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
      setError("Unable to connect to server.");
    }
  };

  return <div className="page-content"><div className="page-heading"><div><div className="eyebrow">ORGANIZE</div><h1>Category management</h1><p>Create and organize categories for your transactions.</p></div></div>
    <div className="category-layout"><section className="panel category-manager"><div className="panel-heading"><div><h2>Manage categories</h2><p>Choose which category type to manage.</p></div><span className="panel-heading-icon"><Tags size={18}/></span></div>
      <div className="category-tabs"><button className={type==="expense"?"selected":""} onClick={()=>{setType("expense");setEditing(null);setError("");}}>Expense categories <span>{categories.expense.length}</span></button><button className={type==="income"?"selected":""} onClick={()=>{setType("income");setEditing(null);setError("");}}>Income categories <span>{categories.income.length}</span></button></div>
      <form className="add-category-form" onSubmit={add}><label className="field"><span>New {type} category</span><input value={value} onChange={e=>setValue(e.target.value)} placeholder="Enter category name"/></label><button className="button button-primary" type="submit"><Plus size={17}/> Add category</button></form>
      {error&&<div className="form-error">{error}</div>}
      <div className="category-list-heading"><strong>{type==="income"?"Income":"Expense"} categories</strong><span>{categories[type].length} total</span></div>
      <div className="managed-list">{categories[type].map((name,i)=><div className="managed-category" key={name}><span className="category-dot" style={{background:type==="income"?"#20a779":"#e49a46"}}/>{editing===name?<input className="inline-edit" value={editValue} onChange={e=>setEditValue(e.target.value)} autoFocus/>:<strong>{name}</strong>}<div className="row-actions">{editing===name?<><button className="icon-button success" onClick={()=>saveEdit(name)}><Check size={16}/></button><button className="icon-button" onClick={()=>setEditing(null)}><X size={16}/></button></>:<><button className="icon-button" onClick={()=>startEdit(name)} title="Rename"><Pencil size={15}/></button><button className="icon-button danger" onClick={()=>remove(name)} title="Delete"><Trash2 size={15}/></button></>}</div></div>)}</div>
    </section><aside className="category-help"><div className="help-icon"><Tags size={22}/></div><h3>Keep things organized</h3><p>Categories help you understand where your money comes from and where it goes.</p><div className="help-example"><span className="example-dot green"/> <span>Income</span><small>Salary, Freelance, Gift</small></div><div className="help-example"><span className="example-dot orange"/> <span>Expenses</span><small>Food, Bills, Transport</small></div></aside></div>
  </div>;
}