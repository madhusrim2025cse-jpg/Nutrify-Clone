import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Apple,
  CalendarClock,
  LayoutDashboard,
  Leaf,
  LogOut,
  PlusCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

export default function Sidebar({ isOpen, onClose }) {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    onClose?.();
    navigate('/login');
  };

  const initial = user?.email ? user.email.charAt(0) : 'N';

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Sidebar Navigation">
        <div className="sidebar-top">
          <div className="sidebar-brand-row">
            <Link to="/" className="sidebar-brand" onClick={onClose}>
              <span className="sidebar-logo-mark">
                <Leaf size={18} strokeWidth={2.4} />
              </span>
              <span>Nutrify</span>
            </Link>
            <button
              type="button"
              className="sidebar-close-btn"
              onClick={onClose}
              aria-label="Close sidebar"
            >
              <X size={20} />
            </button>
          </div>

          <nav className="sidebar-nav">
            <span className="sidebar-section-label">Nutrition</span>
            <NavLink
              to="/dashboard"
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </NavLink>
            <NavLink
              to="/foods"
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <Apple size={18} />
              <span>Food Explorer</span>
            </NavLink>
            <NavLink
              to="/add-food"
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <PlusCircle size={18} />
              <span>Log Meal</span>
            </NavLink>
            <NavLink
              to="/tracking"
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <CalendarClock size={18} />
              <span>My Tracking</span>
            </NavLink>

            {isAdmin && (
              <>
                <span className="sidebar-section-label" style={{ marginTop: '14px' }}>
                  Administration
                </span>
                <NavLink
                  to="/admin"
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                  onClick={onClose}
                >
                  <ShieldCheck size={18} />
                  <span>Admin Dashboard</span>
                </NavLink>
              </>
            )}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-profile">
            <div className="sidebar-avatar">{initial}</div>
            <div className="sidebar-profile-meta">
              <div className="sidebar-profile-email" title={user?.email}>
                {user?.email || 'Member'}
              </div>
              <span className="sidebar-profile-role">{user?.role || 'user'}</span>
            </div>
          </div>

          <button type="button" className="sidebar-logout-btn" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}

