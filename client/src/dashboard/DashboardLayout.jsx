import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/dashboard',          label: 'Dashboard',      icon: '▣' },
  { to: '/dashboard/profile',  label: 'My Profile',     icon: '◉' },
  { to: '/dashboard/trips',    label: 'My Trips',       icon: '◈' },
  { to: '/dashboard/saved',    label: 'Saved Trips',    icon: '◇' },
  { to: '/dashboard/settings', label: 'Settings',       icon: '◎' },
];

const PAGE_TITLES = {
  '/dashboard':          'Dashboard',
  '/dashboard/profile':  'My Profile',
  '/dashboard/trips':    'My Trips',
  '/dashboard/saved':    'Saved Trips',
  '/dashboard/settings': 'Settings',
};

export default function DashboardLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const pageTitle = PAGE_TITLES[pathname] || 'Dashboard';

  return (
    <div className="dash-shell">

      {/* ── Sidebar ── */}
      <aside className="dash-sidebar">
        <div className="dash-logo" onClick={() => navigate('/')}>
          <span className="dash-logo-dot">●</span>
          <span className="dash-logo-text">Stray Dog</span>
        </div>

        <nav className="dash-nav">
          {NAV_ITEMS.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/dashboard'}
              className={({ isActive }) =>
                `dash-nav-item ${isActive ? 'dash-nav-item--active' : ''}`
              }
            >
              <span className="dash-nav-icon">{icon}</span>
              <span className="dash-nav-label">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="dash-sidebar-footer">
          <button className="dash-signout" onClick={() => { localStorage.removeItem('sdb_user'); navigate('/'); }}>
            <span className="dash-nav-icon">→</span> Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="dash-main">
        <header className="dash-topbar">
          <div className="dash-logo" style={{ cursor: 'pointer', border: 'none', padding: '0' }} onClick={() => navigate('/dashboard')}>
            <span className="dash-logo-dot">●</span>
            <span className="dash-logo-text">Stray Dog Blog</span>
          </div>
          <ul className="navbar-links">
            <li>
              <button className="dash-topbar-navlink" onClick={() => navigate('/dashboard')}>Dashboard</button>
            </li>
            <li>
              <button className="dash-topbar-navlink" onClick={() => navigate('/adventures/create')}>Create Adventure</button>
            </li>
            <li>
              <button className="dash-topbar-navlink" onClick={() => navigate('/adventures')}>Find Adventure</button>
            </li>
          </ul>
        </header>

        <div className="dash-content">
          <Outlet />
        </div>
      </div>

    </div>
  );
}
