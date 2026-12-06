
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, LockKeyhole, ArrowLeft } from "lucide-react";
import API_BASE_URL from "../api";


export default function AdminAuth() {
  const [isLogin, setIsLogin] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [adminCode, setAdminCode] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const csrfResponse = await fetch(
        `${API_BASE_URL}/api/csrf/`,
        { credentials: "include" }
      );

      const csrfData = await csrfResponse.json();

      const endpoint = isLogin
        ? "login/"
        : "register/";

      const body = isLogin
        ? { username, password }
        : { username, email, password, admin_code: adminCode };

      const response = await fetch(
        `${API_BASE_URL}/api/admin/${endpoint}`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "X-CSRFToken": csrfData.csrfToken
          },
          body: JSON.stringify(body)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      if (isLogin) {
        window.dispatchEvent(new Event("auth-changed"));
        navigate("/admin-dashboard");
      } else {
        setMessage("Admin registration successful! Please login.");
        setIsLogin(true);
        setPassword("");
        setAdminCode("");
      }

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      background: "#f4f7fb",
      padding: "20px"
    }}>
      <div style={{
        width: "100%",
        maxWidth: "430px",
        background: "#fff",
        padding: "35px",
        borderRadius: "16px",
        boxShadow: "0 8px 30px rgba(0,0,0,0.08)"
      }}>
        <button
          onClick={() => navigate("/")}
          style={{
            border: "none",
            background: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "6px",
            marginBottom: "20px"
          }}
        >
          <ArrowLeft size={18} /> Back to PennyWise
        </button>

        <div style={{ textAlign: "center", marginBottom: "25px" }}>
          <ShieldCheck size={45} color="#2563eb" />
          <h2>{isLogin ? "Admin Login" : "Admin Registration"}</h2>
          <p style={{ color: "#64748b" }}>
            PennyWise Administration
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Username</label>
          <input
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={inputStyle}
            placeholder="Enter username"
          />

          {!isLogin && (
            <>
              <label>Email</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={inputStyle}
                placeholder="Enter email"
              />

              <label>Admin Registration Code</label>
              <input
                required
                type="password"
                value={adminCode}
                onChange={(e) => setAdminCode(e.target.value)}
                style={inputStyle}
                placeholder="Enter admin code"
              />
            </>
          )}

          <label>Password</label>
          <input
            required
            type="password"
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={inputStyle}
            placeholder="Enter password"
          />

          {message && (
            <p style={{ color: "#dc2626", fontSize: "14px" }}>
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "13px",
              marginTop: "15px",
              background: "#2563eb",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontWeight: "600",
              cursor: "pointer"
            }}
          >
            {loading
              ? "Please wait..."
              : isLogin
                ? "Login as Admin"
                : "Register as Admin"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: "22px" }}>
          {isLogin
            ? "Don't have an admin account?"
            : "Already have an admin account?"}
          {" "}
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setMessage("");
            }}
            style={{
              border: "none",
              background: "none",
              color: "#2563eb",
              cursor: "pointer",
              fontWeight: "600"
            }}
          >
            {isLogin ? "Register" : "Login"}
          </button>
        </p>
      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "12px",
  marginTop: "7px",
  marginBottom: "17px",
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  boxSizing: "border-box"
};
