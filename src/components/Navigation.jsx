import { NavLink, useNavigate } from 'react-router'

function Navigation({ user, onLogout }) {
  const navigate = useNavigate()
  const role = user?.role || 'cashier'

  const allMenuItems = [
    {
      path: '/pos',
      label: 'POS / Sales',
      roles: ['admin', 'cashier'],
    },
    {
      path: '/products',
      label: 'Products',
      roles: ['admin', 'cashier'],
    },
    {
      path: '/low-stock',
      label: 'Low-Stock Alerts',
      roles: ['admin', 'cashier'],
    },
  ]

  const menuItems = allMenuItems.filter((item) => item.roles.includes(role))

  const handleLogout = () => {
    onLogout?.()
    navigate('/login')
  }

  return (
    <aside className="sidebar">
      <div>
        <h2
          className="brand-title"
          onClick={() => navigate(role === 'admin' ? '/products' : '/pos')}
          style={{ cursor: 'pointer' }}
        >
          Clothes Shop POS
        </h2>

        <nav className="nav-menu">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                isActive ? 'nav-btn active' : 'nav-btn'
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>

      {user && (
        <div className="sidebar-footer">
          <div className="user-info">
            <strong>{user.name}</strong>
            <span>Role: {user.role}</span>
          </div>
          {onLogout && (
            <button
              type="button"
              className="btn-outline full-width"
              onClick={handleLogout}
            >
              Log out
            </button>
          )}
        </div>
      )}
    </aside>
  )
}

export default Navigation
