
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Wallet,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  TrendingUp,
  ShieldCheck,
  ArrowLeft,
  Sparkles
} from "lucide-react";

import API_BASE_URL from "../api";

const API = `${API_BASE_URL}/api`;

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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
        throw new Error(data.error || "Something went wrong.");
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
    <div className="auth-wrapper">
      <div className="auth-container">

        <section className="auth-left">
          <div className="auth-brand">
            <Wallet size={29} />
            <span>PennyWise</span>
          </div>

          <div className="auth-left-content">
            <div className="auth-badge">
              <Sparkles size={15} />
              SMART FINANCIAL MANAGEMENT
            </div>

            <h1>
              Your Money.
              <br />
              Your Goals.
              <br />
              <span>Your Future.</span>
            </h1>

            <p>
              Take control of your finances with smart tracking,
              simple budgeting and clear financial insights.
            </p>

            <div className="auth-benefit">
              <span><TrendingUp size={20} /></span>
              <div>
                <strong>Track your progress</strong>
                <small>Understand your income and expenses.</small>
              </div>
            </div>

            <div className="auth-benefit">
              <span><ShieldCheck size={20} /></span>
              <div>
                <strong>Stay organized</strong>
                <small>Keep your financial records in one place.</small>
              </div>
            </div>
          </div>

          <div className="auth-left-footer">
            Your money, your control.
          </div>
        </section>

        <section className="auth-right">
          <div className="auth-form-card">

            <div className="auth-mobile-brand">
              <Wallet size={27} />
              <span>PennyWise</span>
            </div>

            <div className="auth-heading">
              <div className="auth-icon">
                {isLogin ? <Lock size={25} /> : <User size={25} />}
              </div>

              <h2>
                {isLogin ? "Welcome Back!" : "Create Your Account"}
              </h2>

              <p>
                {isLogin
                  ? "Login to continue managing your finances."
                  : "Join PennyWise and start managing your money."}
              </p>
            </div>

            <div className="auth-tabs">
              <button
                type="button"
                className={isLogin ? "auth-tab active" : "auth-tab"}
                onClick={() => {
                  setIsLogin(true);
                  setMessage("");
                }}
              >
                Login
              </button>

              <button
                type="button"
                className={!isLogin ? "auth-tab active" : "auth-tab"}
                onClick={() => {
                  setIsLogin(false);
                  setMessage("");
                }}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">

              {!isLogin && (
                <div className="auth-field">
                  <label>Full Name</label>
                  <div className="auth-input-box">
                    <User size={18} />
                    <input
                      type="text"
                      placeholder="Enter your full name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>
                </div>
              )}

              <div className="auth-field">
                <label>Username</label>
                <div className="auth-input-box">
                  <User size={18} />
                  <input
                    type="text"
                    placeholder="Enter your username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>
              </div>

              {!isLogin && (
                <div className="auth-field">
                  <label>Email Address</label>
                  <div className="auth-input-box">
                    <Mail size={18} />
                    <input
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>
              )}

              <div className="auth-field">
                <label>Password</label>
                <div className="auth-input-box">
                  <Lock size={18} />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    className="auth-eye"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {!isLogin && (
                <div className="auth-field">
                  <label>Confirm Password</label>
                  <div className="auth-input-box">
                    <Lock size={18} />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Confirm your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      minLength={8}
                    />
                    <button
                      type="button"
                      className="auth-eye"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label="Toggle confirm password visibility"
                    >
                      {showConfirmPassword
                        ? <EyeOff size={18} />
                        : <Eye size={18} />}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                {loading
                  ? "Please wait..."
                  : isLogin
                    ? "Login to Account"
                    : "Create Account"}
              </button>
            </form>

            {message && (
              <p className="auth-message" role="status">
                {message}
              </p>
            )}

            <div className="auth-back">
              <button type="button" onClick={() => navigate("/")}>
                <ArrowLeft size={16} />
                Back to Welcome
              </button>
            </div>

            <p className="auth-bottom-text">
              Securely manage your personal finances with PennyWise.
            </p>

          </div>
        </section>
      </div>
    </div>
  );
}
