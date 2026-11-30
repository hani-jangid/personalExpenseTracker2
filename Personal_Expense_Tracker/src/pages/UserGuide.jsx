
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Wallet,
  ReceiptText,
  Tags,
  UserCircle,
  ArrowLeft
} from "lucide-react";

export default function UserGuide() {
  const navigate = useNavigate();

  const guides = [
    {
      icon: LayoutDashboard,
      title: "Dashboard",
      description:
        "View your total income, total expenses, available balance and recent transactions."
    },
    {
      icon: Wallet,
      title: "Add Income & Expenses",
      description:
        "Use Add Income to record money received and Add Expense to record money spent."
    },
    {
      icon: ReceiptText,
      title: "Transactions",
      description:
        "View your transaction history and manage your recorded income and expenses."
    },
    {
      icon: Tags,
      title: "Categories",
      description:
        "Organize your income and expenses using categories such as Salary, Food, Bills and Shopping."
    },
    {
      icon: UserCircle,
      title: "My Account",
      description:
        "Open My Account to access the Login and Register options."
    }
  ];

  return (
    <div style={{ padding: "10px 0 30px" }}>
      <button
        onClick={() => navigate("/")}
        style={{
          border: "none",
          background: "transparent",
          cursor: "pointer",
          color: "#4059d8",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          marginBottom: "20px"
        }}
      >
        <ArrowLeft size={18} /> Back to Dashboard
      </button>

      <h1 style={{ color: "#172033" }}>User Guide</h1>
      <p style={{ color: "#718096", marginBottom: "25px" }}>
        Learn how to use PennyWise Personal Expense Tracker.
      </p>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
        gap: "18px"
      }}>
        {guides.map((item, index) => {
          const Icon = item.icon;

          return (
            <div
              key={index}
              style={{
                background: "white",
                padding: "22px",
                borderRadius: "14px",
                border: "1px solid #e8edf5"
              }}
            >
              <Icon size={28} color="#4059d8" />
              <h3 style={{ color: "#172033", marginTop: "15px" }}>
                {item.title}
              </h3>
              <p style={{
                color: "#718096",
                lineHeight: "1.6",
                fontSize: "14px"
              }}>
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
