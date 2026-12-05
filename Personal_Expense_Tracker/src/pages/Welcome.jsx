
import { useNavigate } from "react-router-dom";
import {
  Wallet,
  TrendingUp,
  ShieldCheck,
  ChartNoAxesCombined,
  ArrowRight,
  Sparkles
} from "lucide-react";

export default function Welcome() {
  const navigate = useNavigate();

  return (
    <div style={styles.wrapper}>
      <nav className="welcome-navbar" style={styles.navbar}>
        <div style={styles.brand}>
          <Wallet size={27} />
          <span>PennyWise</span>
        </div>
        <span className="welcome-tagline" style={styles.tagline}>SMART MONEY MANAGEMENT</span>
      </nav>

      <main style={styles.main}>
        <section className="welcome-hero" style={styles.hero}>
          <div style={styles.content}>
            <div style={styles.badge}>
              <Sparkles size={15} />
              YOUR PERSONAL FINANCE PARTNER
            </div>

            <h1 style={styles.heading}>
              Take Control of
              <span style={styles.gradientText}> Your Money.</span>
              <br />
              Build Your Future.
            </h1>

            <p style={styles.description}>
              Manage your income, track your expenses, set budgets
              and understand your spending — all in one simple place.
            </p>

            <button
              onClick={() => navigate("/account")}
              style={styles.button}
            >
              Get Started <ArrowRight size={19} />
            </button>

            <p style={styles.motto}>
                Track Every Penny, Build a Better Future.
            </p>

            <div style={styles.trust}>
              <ShieldCheck size={17} />
              Simple • Smart • Organized
            </div>
          </div>

          <div style={styles.visual}>
            <div style={styles.glow}></div>

            <div style={styles.preview}>
              <div style={styles.previewHeader}>
                <div>
                  <small style={styles.muted}>YOUR FINANCES</small>
                  <h3 style={styles.previewTitle}>Money Overview</h3>
                </div>
                <div style={styles.walletIcon}>
                  <Wallet size={23} />
                </div>
              </div>

              <div style={styles.balanceCard}>
                <small>Available Balance</small>
                <h2>₹ 45,850</h2>
                <span>Manage your money wisely</span>
              </div>

              <div style={styles.stats}>
                <div style={styles.statCard}>
                  <div style={styles.statIconGreen}>
                    <TrendingUp size={19} />
                  </div>
                  <small>Income</small>
                  <strong>₹ 60,000</strong>
                </div>

                <div style={styles.statCard}>
                  <div style={styles.statIconRed}>
                    <ChartNoAxesCombined size={19} />
                  </div>
                  <small>Expenses</small>
                  <strong>₹ 14,150</strong>
                </div>
              </div>

              <div style={styles.progress}>
                <div style={styles.progressText}>
                  <strong>Smart Spending</strong>
                  <span>Stay on track</span>
                </div>
                <div style={styles.progressTrack}>
                  <div style={styles.progressFill}></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="welcome-features" style={styles.features}>
          <div className="feature" style={styles.feature}>
            <Wallet size={23} />
            <strong>Track Transactions</strong>
            <span>Keep income and expenses organized.</span>
          </div>

          <div className="feature" style={styles.feature}>
            <ChartNoAxesCombined size={23} />
            <strong>Visual Reports</strong>
            <span>Understand where your money goes.</span>
          </div>

          <div className="feature" style={styles.feature}>
            <ShieldCheck size={23} />
            <strong>Manage Budgets</strong>
            <span>Plan spending and save smarter.</span>
          </div>
        </section>
      </main>

      <footer style={styles.footer}>
        © 2026 PennyWise • Personal Expense Tracker
      </footer>
    </div>
  );
}

const styles = {
  wrapper: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #f7f9ff 0%, #eef2ff 55%, #f8faff 100%)",
    fontFamily: "Arial, sans-serif",
    color: "#172554",
    overflow: "hidden"
  },
  navbar: {
    height: "75px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "0 7%",
    borderBottom: "1px solid #e5eaf5",
    background: "rgba(255,255,255,0.75)"
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    color: "#4059d8",
    fontSize: "23px",
    fontWeight: "800"
  },
  tagline: {
    fontSize: "11px",
    letterSpacing: "2px",
    color: "#71809e",
    fontWeight: "700"
  },
  main: {
    maxWidth: "1200px",
    margin: "auto",
    padding: "55px 25px 35px"
  },
  hero: {
    display: "grid",
    gridTemplateColumns: "1.1fr 0.9fr",
    alignItems: "center",
    gap: "45px",
    minHeight: "440px"
  },
  content: {
    maxWidth: "570px"
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    background: "#e4eaff",
    color: "#4059d8",
    padding: "9px 14px",
    borderRadius: "30px",
    fontSize: "11px",
    fontWeight: "700",
    letterSpacing: "0.7px",
    marginBottom: "23px"
  },
  heading: {
    fontSize: "clamp(36px, 5vw, 55px)",
    lineHeight: "1.13",
    letterSpacing: "-2px",
    margin: "0 0 20px",
    color: "#172554"
  },
  gradientText: {
    color: "#4059d8"
  },
  description: {
    color: "#64748b",
    fontSize: "16px",
    lineHeight: "1.8",
    maxWidth: "490px",
    marginBottom: "27px"
  },
  button: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "12px",
    background: "linear-gradient(110deg, #4059d8, #6478ed)",
    color: "white",
    border: "none",
    borderRadius: "11px",
    padding: "15px 25px",
    fontSize: "15px",
    fontWeight: "700",
    cursor: "pointer",
    boxShadow: "0 9px 22px rgba(64,89,216,0.25)",
    transition: "transform 0.2s ease, box-shadow 0.2s ease"
  },
  motto: {
    color: "#4059d8",
    fontSize: "14px",
    fontWeight: "700",
    margin: "12px 0 18px"
  },
  trust: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    color: "#71809e",
    fontSize: "13px"
  },
  visual: {
    position: "relative",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "25px"
  },
  glow: {
    position: "absolute",
    width: "330px",
    height: "330px",
    borderRadius: "50%",
    background: "#cbd5ff",
    filter: "blur(65px)",
    opacity: 0.65
  },
  preview: {
    position: "relative",
    width: "100%",
    maxWidth: "410px",
    padding: "25px",
    background: "white",
    border: "1px solid #e8ecf7",
    borderRadius: "22px",
    boxShadow: "0 20px 55px rgba(38,55,110,0.13)",
    animation: "floatCard 4s ease-in-out infinite"
  },
  previewHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "22px"
  },
  muted: {
    color: "#94a3b8",
    fontSize: "10px",
    letterSpacing: "1.3px",
    fontWeight: "700"
  },
  previewTitle: {
    margin: "6px 0 0",
    fontSize: "20px"
  },
  walletIcon: {
    background: "#e9edff",
    color: "#4059d8",
    padding: "12px",
    borderRadius: "13px"
  },
  balanceCard: {
    background: "linear-gradient(120deg, #4059d8, #7585f0)",
    color: "white",
    padding: "22px",
    borderRadius: "16px",
    display: "flex",
    flexDirection: "column",
    gap: "8px"
  },
  stats: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "13px",
    marginTop: "16px"
  },
  statCard: {
    display: "flex",
    flexDirection: "column",
    gap: "9px",
    padding: "15px",
    border: "1px solid #edf0f7",
    borderRadius: "13px",
    color: "#172554"
  },
  statIconGreen: {
    color: "#16a36a",
    background: "#e7f8ef",
    padding: "8px",
    borderRadius: "9px",
    width: "fit-content"
  },
  statIconRed: {
    color: "#e15b68",
    background: "#fff0f1",
    padding: "8px",
    borderRadius: "9px",
    width: "fit-content"
  },
  progress: {
    marginTop: "20px",
    padding: "16px",
    background: "#f8f9fd",
    borderRadius: "12px"
  },
  progressText: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "12px",
    marginBottom: "12px"
  },
  progressTrack: {
    height: "8px",
    background: "#e4e9f5",
    borderRadius: "20px",
    overflow: "hidden"
  },
  progressFill: {
    width: "72%",
    height: "100%",
    background: "linear-gradient(90deg, #4059d8, #8290f4)",
    borderRadius: "20px"
  },
  features: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "18px",
    marginTop: "35px"
  },
  feature: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    padding: "22px",
    background: "rgba(255,255,255,0.8)",
    border: "1px solid #e7ebf5",
    borderRadius: "15px",
    color: "#4059d8"
  },
  footer: {
    textAlign: "center",
    color: "#94a3b8",
    padding: "20px",
    fontSize: "12px"
  }
};
