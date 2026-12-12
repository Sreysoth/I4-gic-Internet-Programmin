import { Outlet } from 'react-router'
import Navigation from './Navigation'

export default function Layout({ user, onLogout, lowStockCount }) {
  return (
    <div className="app-shell">
      <Navigation
        user={user}
        onLogout={onLogout}
        lowStockCount={lowStockCount}
      />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}
