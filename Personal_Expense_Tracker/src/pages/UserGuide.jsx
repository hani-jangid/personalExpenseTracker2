
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Wallet,
  ReceiptText,
  Tags,
  UserCircle,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  BookOpen,
  CircleHelp
} from "lucide-react";

export default function UserGuide() {
  const navigate = useNavigate();

  const guides = [
    {
      icon: LayoutDashboard,
      number: "01",
      title: "Dashboard",
      description:
        "View your total income, total expenses, available balance and recent transactions.",
      color: "blue"
    },
    {
      icon: Wallet,
      number: "02",
      title: "Add Income & Expenses",
      description:
        "Use Add Income to record money received and Add Expense to record money spent.",
      color: "green"
    },
    {
      icon: ReceiptText,
      number: "03",
      title: "Transactions",
      description:
        "View your transaction history and manage your recorded income and expenses.",
      color: "purple"
    },
    {
      icon: Tags,
      number: "04",
      title: "Categories",
      description:
        "Organize your income and expenses using categories such as Salary, Food, Bills and Shopping.",
      color: "orange"
    },
    {
      icon: UserCircle,
      number: "05",
      title: "My Account",
      description:
        "Access your account options and manage your login session securely.",
      color: "pink"
    }
  ];

  return (
    <div className="page-content user-guide-page">

      <button
        className="guide-back"
        onClick={() => navigate("/")}
      >
        <ArrowLeft size={17} />
        Back to Dashboard
      </button>

      <section className="guide-hero">
        <div className="guide-hero-content">
          <span className="guide-eyebrow">
            <Sparkles size={15} />
            PENNYWISE HELP CENTRE
          </span>

          <h1>Welcome to User Guidance</h1>

          <p>
            Everything you need to know about using PennyWise.
            Follow these simple guides to manage your money with confidence.
          </p>

          <div className="guide-hero-note">
            <BookOpen size={18} />
            <span>Simple steps. Smarter money management.</span>
          </div>
        </div>

        <div className="guide-hero-icon">
          <CircleHelp size={76} strokeWidth={1.3} />
          <span className="guide-sparkle sparkle-one">✦</span>
          <span className="guide-sparkle sparkle-two">✧</span>
        </div>
      </section>

      <div className="guide-section-heading">
        <div>
          <span>GETTING STARTED</span>
          <h2>Explore PennyWise Features</h2>
          <p>Learn what each section does and how to use it.</p>
        </div>

        <span className="guide-count">
          {guides.length} Guides
        </span>
      </div>

      <div className="guide-grid">
        {guides.map(item => {
          const Icon = item.icon;

          return (
            <div
              className="guide-card"
              key={item.number}
            >
              <div className="guide-card-top">
                <span className={`guide-icon ${item.color}`}>
                  <Icon size={23} />
                </span>

                <span className="guide-number">
                  {item.number}
                </span>
              </div>

              <h3>{item.title}</h3>

              <p>{item.description}</p>

              <div className="guide-card-footer">
                <span>Feature guide</span>
                <ArrowRight size={17} />
              </div>
            </div>
          );
        })}
      </div>

      <section className="guide-bottom-banner">
        <div className="guide-bottom-icon">
          <Wallet size={25} />
        </div>

        <div>
          <h3>Ready to manage your money?</h3>
          <p>Go to your dashboard and start tracking your finances.</p>
        </div>

        <button
          className="guide-dashboard-btn"
          onClick={() => navigate("/")}
        >
          Go to Dashboard
          <ArrowRight size={17} />
        </button>
      </section>

    </div>
  );
}
