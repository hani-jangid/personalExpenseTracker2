
import { useMemo, useState } from "react";
import { BarChart3, TrendingUp, TrendingDown, Wallet } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function Reports({ transactions = [] }) {
    const [selectedMonth, setSelectedMonth] = useState(
        new Date().toISOString().slice(0, 7)
    );

    const filteredTransactions = transactions.filter(t =>
        t.date?.startsWith(selectedMonth)
    );

  const report = useMemo(() => {
    const income = filteredTransactions.filter(t => t.type === "income")
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const expense = filteredTransactions.filter(t => t.type === "expense")
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const savings = income - expense;

    const categoryTotals = {};

    filteredTransactions.filter(t => t.type === "expense")
      .forEach(t => {
        categoryTotals[t.category] =
          (categoryTotals[t.category] || 0) + Number(t.amount);
      });

    return {
      income,
      expense,
      savings,
      categoryTotals
    };
  }, [filteredTransactions]);

  const maxCategoryExpense = Math.max(
    ...Object.values(report.categoryTotals),
    0
    );

  const formatAmount = amount =>
    `₹${amount.toLocaleString("en-IN")}`;

  const downloadReport = () => {
    const headers = ["Date", "Type", "Category", "Amount", "Description"];

    const rows = filteredTransactions.map(t => [
        t.date,
        t.type,
        t.category,
        t.amount,
        t.description || ""
    ]);

    const csvContent = [headers, ...rows]
        .map(row => row.map(value => `"${value ?? ""}"`).join(","))
        .join("\n");

    const blob = new Blob([csvContent], {
        type: "text/csv;charset=utf-8;"
    });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `PennyWise-Report-${selectedMonth}.csv`;
    link.click();

    URL.revokeObjectURL(link.href);
    };

    const downloadPDF = () => {
        const doc = new jsPDF();

        doc.setFontSize(20);
        doc.text("PennyWise - Monthly Report", 14, 20);

        doc.setFontSize(12);
        doc.text(`Month: ${selectedMonth}`, 14, 30);

        autoTable(doc, {
            startY: 40,
            head: [["Summary", "Amount"]],
            body: [
            ["Total Income", formatAmount(report.income)],
            ["Total Expenses", formatAmount(report.expense)],
            ["Net Savings", formatAmount(report.savings)]
            ]
        });

        autoTable(doc, {
            startY: doc.lastAutoTable.finalY + 10,
            head: [["Date", "Type", "Category", "Amount", "Description"]],
            body: filteredTransactions.map(t => [
            t.date || "",
            t.type || "",
            t.category || "",
            formatAmount(Number(t.amount)),
            t.description || ""
            ]),
            styles: { fontSize: 8 }
        });

        doc.save(`PennyWise-Report-${selectedMonth}.pdf`);
        };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Monthly Reports</h1>
      <p>Understand your income, expenses and savings.</p>

      <div style={{ marginTop: "20px", marginBottom: "20px" }}>
        <label style={{ fontWeight: "600", marginRight: "12px" }}>
            Select Month:
        </label>

        <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            style={{
            padding: "10px",
            border: "1px solid #ddd",
            borderRadius: "8px",
            fontSize: "14px"
            }}
        />
        </div>

        <button
            onClick={downloadReport}
            style={{
                marginTop: "15px",
                padding: "11px 18px",
                background: "#4059d8",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "600"
            }}
            >
            Download Report (CSV)
            </button>

        <button
            onClick={downloadPDF}
            style={{
                marginTop: "15px",
                marginLeft: "10px",
                padding: "11px 18px",
                background: "#dc2626",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "600"
            }}
            >
            Download Report (PDF)
            </button>

      <div style={styles.grid}>
        <div style={styles.card}>
          <TrendingUp color="green" />
          <h3>Total Income</h3>
          <h2>{formatAmount(report.income)}</h2>
        </div>

        <div style={styles.card}>
          <TrendingDown color="red" />
          <h3>Total Expenses</h3>
          <h2>{formatAmount(report.expense)}</h2>
        </div>

        <div style={styles.card}>
          <Wallet color="#4059d8" />
          <h3>Net Savings</h3>
          <h2>{formatAmount(report.savings)}</h2>
        </div>
      </div>

      <div style={styles.section}>
        <h2>
          <BarChart3 size={20} /> Expense by Category
        </h2>

        {Object.entries(report.categoryTotals).length === 0 ? (
          <p>No expense records available.</p>
        ) : (
          Object.entries(report.categoryTotals).map(([category, amount]) => (
            <div key={category} style={{ marginBottom: "20px" }}>
                <div style={styles.categoryRow}>
                <strong>{category}</strong>
                <span>{formatAmount(amount)}</span>
                </div>

                <div style={{
                height: "9px",
                background: "#e2e8f0",
                borderRadius: "10px",
                overflow: "hidden"
                }}>
                <div style={{
                    width: `${(amount / maxCategoryExpense) * 100}%`,
                    height: "100%",
                    background: "#4059d8",
                    borderRadius: "10px"
                }} />
                </div>
            </div>
            ))
        )}
      </div>
    </div>
  );
}

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "16px",
    marginTop: "25px"
  },
  card: {
    background: "white",
    padding: "22px",
    borderRadius: "12px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.06)"
  },
  section: {
    background: "white",
    padding: "22px",
    borderRadius: "12px",
    marginTop: "25px"
  },
  categoryRow: {
    display: "flex",
    justifyContent: "space-between",
    padding: "14px 0",
    borderBottom: "1px solid #eee"
  }
};
