import { useState } from "react";
import { useNavigate } from "react-router";

export default function LoginPage({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!username.trim()) newErrors.username = "Username is required";
    if (!password.trim()) newErrors.password = "Password is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const cleanUser = username.trim().toLowerCase();
    if (cleanUser === "admin" || cleanUser === "cashier") {
      const role = cleanUser === "admin" ? "admin" : "cashier";
      const displayName = cleanUser === "admin" ? "Sam" : "Cashier 1";
      onLogin({ name: displayName, role });
      navigate(role === "admin" ? "/dashboard" : "/pos");
    } else {
      setErrors({ username: "Use demo account: admin or cashier" });
    }
  };

  return (
    <div className="login-wrapper">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1>Clothes Shop POS</h1>
        <p className="subtitle">Sign in to continue</p>

        <div className="form-group">
          <label htmlFor="login-username">Username</label>
          <input
            id="login-username"
            type="text"
            placeholder="admin or cashier"
            className={errors.username ? "input-error" : ""}
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setErrors((prev) => ({ ...prev, username: "" }));
            }}
          />
          {errors.username && (
            <span className="error-text">{errors.username}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            placeholder="Enter any password"
            className={errors.password ? "input-error" : ""}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setErrors((prev) => ({ ...prev, password: "" }));
            }}
          />
          {errors.password && (
            <span className="error-text">{errors.password}</span>
          )}
        </div>

        <button type="submit" className="btn-dark full-width">
          Log in
        </button>

        <p className="demo-hint">
          Demo accounts: <strong>admin</strong> or <strong>cashier</strong>{" "}
          (any password)
        </p>
      </form>
    </div>
  );
}
