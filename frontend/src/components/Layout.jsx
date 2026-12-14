import { Outlet } from "react-router";
import Navigation from "./Navigation";

export default function Layout({ user, onLogout, lowStockCount, errorMessage }) {
  return (
    <div className="app-shell">
      <Navigation
        user={user}
        onLogout={onLogout}
        lowStockCount={lowStockCount}
      />
      <main className="main-content">
        {errorMessage && <div className="error-box" role="alert">{errorMessage}</div>}
        <Outlet />
      </main>
    </div>
  );
}
