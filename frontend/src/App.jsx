
import { useState } from "react";
import "./App.css";
import Dashboard from "./Dashboard";
import AdminDashboard from "./AdminDashboard";
const API = "http://localhost:8081/api/auth";

function App() {
  const [isLogin, setIsLogin] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(
    Boolean(localStorage.getItem("token"))
  );

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    const endpoint = isLogin ? "/login" : "/register";

    const body = isLogin
      ? { email, password }
      : { fullName, email, password };

    try {
      const response = await fetch(API + endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });

      const result = await response.json().catch(() => null);

      if (response.ok) {
        if (isLogin) {
          localStorage.setItem("token", result.token);
          localStorage.setItem("email", result.email);
          localStorage.setItem("fullName", result.fullName);
          localStorage.setItem("role", result.role);

          setIsAuthenticated(true);
        } else {
          setMessage("Registration successful! Please sign in.");
          setIsLogin(true);
          setPassword("");
        }
      } else {
        setMessage(
          result?.detail ||
          result?.message ||
          result?.error ||
          "Login or registration failed."
        );
      }
    } catch (error) {
      setMessage("Cannot connect to Auth Service.");
    }

    setLoading(false);
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    localStorage.removeItem("fullName");
    localStorage.removeItem("role");

    setIsAuthenticated(false);
    setMessage("");
    setPassword("");
  }

  // Display dashboard after successful login
  if (isAuthenticated) {
    const role = localStorage.getItem("role");

    if (role === "ADMIN") {
        return <AdminDashboard onLogout={handleLogout} />;
    }

    return <Dashboard onLogout={handleLogout} />;
}

  return (
    <div className="page">
      <div className="bank-card">

        <div className="brand">
          <div className="brand-icon">₹</div>
          <h2>FinTrust Bank</h2>
        </div>

        <h1>{isLogin ? "Welcome Back" : "Create Account"}</h1>

        <p className="subtitle">
          {isLogin
            ? "Sign in to access your banking dashboard"
            : "Register to get started with secure banking"}
        </p>

        <div className="tabs">
          <button
            className={isLogin ? "active" : ""}
            onClick={() => {
              setIsLogin(true);
              setMessage("");
            }}
          >
            Sign In
          </button>

          <button
            className={!isLogin ? "active" : ""}
            onClick={() => {
              setIsLogin(false);
              setMessage("");
            }}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="form-group">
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

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
          </div>

          <button
            className="submit-btn"
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isLogin
                ? "Sign In"
                : "Create Account"}
          </button>
        </form>

        {message && (
          <div className="message">{message}</div>
        )}

        <p className="footer-text">
          Secure Banking | Protected Customer Accounts
        </p>

      </div>
    </div>
  );
}

export default App;
