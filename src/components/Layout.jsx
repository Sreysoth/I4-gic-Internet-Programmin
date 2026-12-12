import { Outlet } from 'react-router'
import Navigation from './Navigation'

export default function Layout({ user, onLogout }) {
  return (
    <div className="app-shell">
      <Navigation user={user} onLogout={onLogout} />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}
