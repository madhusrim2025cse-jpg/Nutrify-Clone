import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Leaf, Menu } from 'lucide-react';
import Sidebar from './Sidebar';

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="app-main">
        <div className="app-topbar">
          <Link to="/" className="app-topbar-brand">
            <Leaf size={20} />
            <span>Nutrify</span>
          </Link>
          <button
            type="button"
            className="app-topbar-menu-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu size={20} />
          </button>
        </div>
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

