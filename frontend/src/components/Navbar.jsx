import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand" onClick={() => setMenuOpen(false)}>
          <span className="navbar-logo-mark">
            <Leaf size={20} strokeWidth={2.2} />
          </span>
          <span>Nutrify</span>
        </Link>

        <nav className="navbar-links" aria-label="Main Navigation">
          <Link to="/#features" className="navbar-link">
            Features
          </Link>
          <Link to="/#preview" className="navbar-link">
            Preview
          </Link>
          <Link to="/#benefits" className="navbar-link">
            Benefits
          </Link>
        </nav>

        <div className="navbar-actions">
          {isAuthenticated ? (
            <>
              <Link to={isAdmin ? '/admin' : '/dashboard'} className="btn btn-secondary">
                {isAdmin ? 'Admin Console' : 'Dashboard'}
              </Link>
              <button type="button" onClick={handleLogout} className="btn btn-primary">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary">
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="navbar-mobile-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {menuOpen && (
        <div className="navbar-mobile-drawer">
          <Link to="/#features" className="navbar-link" onClick={() => setMenuOpen(false)}>
            Features
          </Link>
          <Link to="/#preview" className="navbar-link" onClick={() => setMenuOpen(false)}>
            Preview
          </Link>
          <Link to="/#benefits" className="navbar-link" onClick={() => setMenuOpen(false)}>
            Benefits
          </Link>
          <div className="navbar-mobile-actions">
            {isAuthenticated ? (
              <>
                <Link
                  to={isAdmin ? '/admin' : '/dashboard'}
                  className="btn btn-secondary"
                  onClick={() => setMenuOpen(false)}
                >
                  {isAdmin ? 'Admin Console' : 'Dashboard'}
                </Link>
                <button type="button" onClick={handleLogout} className="btn btn-primary">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="btn btn-secondary"
                  onClick={() => setMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="btn btn-primary"
                  onClick={() => setMenuOpen(false)}
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

