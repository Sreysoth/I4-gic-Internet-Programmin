import { useState } from "react";
import { useNavigate } from "react-router";
import { loginApi } from "../api/posApi";

export default function LoginPage({ onLoginSuccess }) {
  const [email, setEmail] = useState("cashier@pos.local");
  const [password, setPassword] = useState("password123");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const { data } = await loginApi({ email, password });
      onLoginSuccess(data);
      navigate(data.user.role === "admin" ? "/products" : "/pos");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Check your credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-container">
      <form className="login-card" onSubmit={handleSubmit}>
        <h2>Clothes Shop POS</h2>
        <p>Sign in to continue</p>

        {error && <div className="error-box">{error}</div>}

        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit" className="btn-dark full-width" disabled={submitting}>
          {submitting ? "Signing in..." : "Log in"}
        </button>
      </form>
    </div>
  );
}