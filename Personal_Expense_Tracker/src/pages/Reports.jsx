
import { useMemo, useState } from "react";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Wallet,
  Download,
  FileSpreadsheet,
  FileText,
  CalendarDays,
  PiggyBank,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";


export default function Reports({ transactions = [] }) {
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });

  const filteredTransactions = useMemo(
    () => transactions.filter(t => t.date?.startsWith(selectedMonth)),
    [transactions, selectedMonth]
  );

  const report = useMemo(() => {
    const income = filteredTransactions
      .filter(t => t.type === "income")
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const expense = filteredTransactions
      .filter(t => t.type === "expense")
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const savings = income - expense;

    const categoryTotals = {};

    filteredTransactions
      .filter(t => t.type === "expense")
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
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(Number(amount) || 0);

   const formatPdfAmount = amount =>
    "Rs. " + new Intl.NumberFormat("en-IN", {
      maximumFractionDigits: 0
    }).format(Number(amount) || 0); 

  const monthLabel = selectedMonth
    ? new Date(`${selectedMonth}-02T00:00:00`).toLocaleDateString(
        "en-IN",
        { month: "long", year: "numeric" }
      )
    : "";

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
      .map(row =>
        row.map(value => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;"
    });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `PennyWise-Report-${selectedMonth}.csv`;
    link.click();

    URL.revokeObjectURL(link.href);
  };

  const downloadPDF = async () => {
    try {
      const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable")
      ]);

      const doc = new jsPDF();

      doc.setFontSize(20);
      doc.text("PennyWise - Monthly Report", 14, 20);

      doc.setFontSize(12);
      doc.text(`Month: ${selectedMonth}`, 14, 30);

      autoTable(doc, {
        startY: 40,
        head: [["Summary", "Amount"]],
        body: [
          ["Total Income", formatPdfAmount(report.income)],
          ["Total Expenses", formatPdfAmount(report.expense)],
          ["Net Savings", formatPdfAmount(report.savings)]
        ],
        headStyles: { fillColor: [64, 89, 216] }
      });

      autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 10,
        head: [["Date", "Type", "Category", "Amount", "Description"]],
        body: filteredTransactions.map(t => [
          t.date || "",
          t.type || "",
          t.category || "",
          formatPdfAmount(Number(t.amount)),
          t.description || ""
        ]),
        styles: { fontSize: 8 },
        headStyles: { fillColor: [64, 89, 216] }
      });

      doc.save(`PennyWise-Report-${selectedMonth}.pdf`);

    } catch (error) {
      console.error("PDF Download Error:", error);
      alert("PDF download failed: " + error.message);
    }
  };
  return (
    <div className="page-content reports-page">

      <div className="page-heading reports-heading">
        <div>
          <div className="eyebrow">
            <BarChart3 size={15} />
            FINANCIAL ANALYTICS
          </div>
          <h1>Monthly Reports</h1>
          <p>Understand your income, expenses and savings.</p>
        </div>

        <div className="report-month-picker">
          <CalendarDays size={17} />
          <input
            type="month"
            value={selectedMonth}
            onChange={e => setSelectedMonth(e.target.value)}
          />
        </div>
      </div>

      <section className="report-hero">
        <div>
          <span>YOUR FINANCIAL SUMMARY</span>
          <h2>{monthLabel}</h2>
          <p>
            You have recorded {filteredTransactions.length} transactions
            during this month.
          </p>
        </div>

        <div className="report-hero-icon">
          <BarChart3 size={55} />
        </div>
      </section>

      <div className="report-downloads">
        <div>
          <strong>Export Your Report</strong>
          <p>Download your monthly financial records.</p>
        </div>

        <div className="report-download-buttons">
          <button
            className="report-download-btn csv-btn"
            onClick={downloadReport}
          >
            <FileSpreadsheet size={17} />
            Download CSV
            <Download size={15} />
          </button>

          <button
            className="report-download-btn pdf-btn"
            onClick={downloadPDF}
          >
            <FileText size={17} />
            Download PDF
            <Download size={15} />
          </button>
        </div>
      </div>

      <div className="report-stats-grid">

        <div className="report-stat-card income-report">
          <div className="report-stat-top">
            <span className="report-stat-icon">
              <TrendingUp size={21} />
            </span>
            <ArrowUpRight size={19} />
          </div>
          <p>Total Income</p>
          <h2>{formatAmount(report.income)}</h2>
          <small>Money received this month</small>
        </div>

        <div className="report-stat-card expense-report">
          <div className="report-stat-top">
            <span className="report-stat-icon">
              <TrendingDown size={21} />
            </span>
            <ArrowDownRight size={19} />
          </div>
          <p>Total Expenses</p>
          <h2>{formatAmount(report.expense)}</h2>
          <small>Money spent this month</small>
        </div>

        <div className="report-stat-card savings-report">
          <div className="report-stat-top">
            <span className="report-stat-icon">
              <PiggyBank size={21} />
            </span>
            <Wallet size={19} />
          </div>
          <p>Net Savings</p>
          <h2>{formatAmount(report.savings)}</h2>
          <small>Income minus expenses</small>
        </div>

      </div>

      <section className="panel report-category-panel">

        <div className="report-section-heading">
          <div className="report-section-icon">
            <BarChart3 size={21} />
          </div>
          <div>
            <h2>Expense by Category</h2>
            <p>Understand where your money is being spent.</p>
          </div>
        </div>

        {Object.entries(report.categoryTotals).length === 0 ? (
          <div className="report-empty">
            <BarChart3 size={35} />
            <strong>No expense records available</strong>
            <p>Expense category analysis will appear here once you add expenses.</p>
          </div>
        ) : (
          <div className="report-category-list">
            {Object.entries(report.categoryTotals)
              .sort((a, b) => b[1] - a[1])
              .map(([category, amount], index) => (
                <div className="report-category-item" key={category}>
                  <div className="report-category-info">
                    <div>
                      <span className="report-category-rank">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <strong>{category}</strong>
                    </div>
                    <span>{formatAmount(amount)}</span>
                  </div>

                  <div className="report-progress-track">
                    <div
                      className="report-progress-fill"
                      style={{
                        width: `${(amount / maxCategoryExpense) * 100}%`
                      }}
                    />
                  </div>
                  <small>
                    {report.expense > 0
                      ? `${((amount / report.expense) * 100).toFixed(1)}% of total expenses`
                      : "0% of total expenses"}
                  </small>
                </div>
              ))}
          </div>
        )}

      </section>

    </div>
  );
}
