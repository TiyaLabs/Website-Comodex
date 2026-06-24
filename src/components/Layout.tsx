import React, { useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, PenLine, History, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Layout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/input', label: 'Input Data', icon: PenLine },
    { path: '/history', label: 'Riwayat', icon: History },
  ];

  return (
    <div className="layout">
      {/* Background container */}
      <div className="dashboard-background"></div>

      {/* Top Navbar */}
      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 24px', height: '70px', flexShrink: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.8)', borderBottom: '1px solid var(--border-color)',
        backdropFilter: 'blur(16px)', zIndex: 50, position: 'sticky', top: 0
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent-color)', letterSpacing: '1px', margin: 0 }}>ANDIKDEX</h2>

          <nav className="desktop-nav" style={{ gap: '8px' }}>
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    padding: '8px 16px', borderRadius: '8px',
                    textDecoration: 'none', fontWeight: isActive ? 600 : 500,
                    color: isActive ? 'var(--accent-color)' : 'var(--text-secondary)',
                    backgroundColor: isActive ? 'rgba(245, 158, 11, 0.1)' : 'transparent',
                    transition: 'all 0.2s'
                  }}
                >
                  <item.icon size={18} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <button
          className="mobile-menu-btn"
          onClick={() => setMobileOpen(!mobileOpen)}
          style={{ background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* Mobile Nav Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            style={{
              position: 'fixed', top: '70px', left: 0, right: 0, backgroundColor: 'rgba(15, 23, 42, 0.95)',
              backdropFilter: 'blur(16px)', borderBottom: '1px solid var(--border-color)', zIndex: 40,
              padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px'
            }}
          >
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '12px',
                    padding: '12px 16px', borderRadius: '8px',
                    textDecoration: 'none', fontWeight: isActive ? 600 : 500,
                    color: isActive ? 'var(--accent-color)' : 'var(--text-secondary)',
                    backgroundColor: isActive ? 'rgba(245, 158, 11, 0.1)' : 'transparent',
                  }}
                >
                  <item.icon size={20} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="main-content">
        <div className="page-container">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
