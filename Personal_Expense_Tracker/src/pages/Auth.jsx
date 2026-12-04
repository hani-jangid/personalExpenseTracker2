
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:8000/api";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");

    if (!isLogin && password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const csrfResponse = await fetch(`${API}/csrf/`, {
        credentials: "include"
      });

      if (!csrfResponse.ok) {
        throw new Error("Unable to get CSRF token.");
      }

      const csrfData = await csrfResponse.json();

      const endpoint = isLogin ? "login" : "register";

      const body = isLogin
        ? { username, password }
        : { username, email, password };

      const response = await fetch(`${API}/${endpoint}/`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": csrfData.csrfToken
        },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Something went wrong."
        );
      }

      setMessage(data.message);

      if (isLogin) {
        window.dispatchEvent(new Event("auth-changed"));
        navigate("/");
      } else {
        setIsLogin(true);
        setFullName("");
        setUsername("");
        setEmail("");
        setPassword("");
        setConfirmPassword("");
        setMessage("Registration successful! Please login.");
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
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
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          )}

          <div style={styles.field}>
            <label>Username</label>
            <input
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

        

        {!isLogin && (
          <div style={styles.field}>
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        )}

        <div style={styles.field}>
          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
              />
            </div>
          )}

          <button
            type="submit"
            style={styles.submit}
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isLogin
                ? "Login"
                : "Create Account"}
          </button>
        </form>

        {message && <p style={styles.message}>{message}</p>}

        <button
          type="button"
          onClick={() => navigate("/")}
          style={styles.back}
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "70vh",
    padding: "20px"
  },
  card: {
    width: "100%",
    maxWidth: "430px",
    padding: "30px",
    background: "white",
    borderRadius: "14px",
    boxShadow: "0 5px 25px rgba(0,0,0,0.08)"
  },
  heading: {
    textAlign: "center",
    color: "#172554",
    marginBottom: "8px"
  },
  subtitle: {
    textAlign: "center",
    color: "#667085",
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
