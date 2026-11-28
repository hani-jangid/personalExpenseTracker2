
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();

    // Actual authentication Django backend se next step mein connect karenge.
    setMessage(
      isLogin
        ? "Login form ready. Backend connection will be added next."
        : "Registration form ready. Backend connection will be added next."
    );
  }

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <h1 style={styles.heading}>Welcome to PennyWise</h1>
        <p style={styles.subtitle}>
          Manage your personal finances with ease.
        </p>

        <div style={styles.tabs}>
          <button
            type="button"
            onClick={() => {
              setIsLogin(true);
              setMessage("");
            }}
            style={{
              ...styles.tab,
              ...(isLogin ? styles.activeTab : {})
            }}
          >
            Login
          </button>

          <button
            type="button"
            onClick={() => {
              setIsLogin(false);
              setMessage("");
            }}
            style={{
              ...styles.tab,
              ...(!isLogin ? styles.activeTab : {})
            }}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div style={styles.field}>
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                required
              />
            </div>
          )}

          <div style={styles.field}>
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              required
            />
          </div>

          <div style={styles.field}>
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              required
              minLength={8}
            />
          </div>

          {!isLogin && (
            <div style={styles.field}>
              <label>Confirm Password</label>
              <input
                type="password"
                placeholder="Confirm your password"
                required
                minLength={8}
              />
            </div>
          )}

          <button type="submit" style={styles.submit}>
            {isLogin ? "Login" : "Create Account"}
          </button>
        </form>

        {message && <p style={styles.message}>{message}</p>}

        <button
          type="button"
          onClick={() => navigate("/")}
          style={styles.back}
        >
          ← Back to Dashboard
        </button>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    minHeight: "75vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "24px"
  },
  card: {
    width: "100%",
    maxWidth: "430px",
    padding: "32px",
    borderRadius: "18px",
    background: "white",
    boxShadow: "0 8px 30px rgba(0,0,0,0.08)"
  },
  heading: {
    fontSize: "26px",
    marginBottom: "8px",
    color: "#172033"
  },
  subtitle: {
    color: "#718096",
    marginBottom: "25px"
  },
  tabs: {
    display: "flex",
    gap: "10px",
    marginBottom: "25px"
  },
  tab: {
    flex: 1,
    padding: "12px",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    background: "white",
    cursor: "pointer",
    fontWeight: "600"
  },
  activeTab: {
    background: "#4059d8",
    color: "white",
    borderColor: "#4059d8"
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    marginBottom: "18px",
    color: "#344054",
    fontWeight: "600"
  },
  submit: {
    width: "100%",
    padding: "13px",
    border: "none",
    borderRadius: "8px",
    background: "#4059d8",
    color: "white",
    fontWeight: "600",
    cursor: "pointer",
    marginTop: "8px"
  },
  message: {
    color: "#4059d8",
    fontSize: "14px",
    marginTop: "15px"
  },
  back: {
    display: "block",
    margin: "20px auto 0",
    border: "none",
    background: "transparent",
    color: "#4059d8",
    cursor: "pointer"
  }
};
