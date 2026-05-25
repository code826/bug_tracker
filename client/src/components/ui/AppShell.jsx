import React from 'react';
import { NavLink } from 'react-router-dom';
import { Card } from './Card';

export function AppShell({ children, actions, theme, onThemeToggle }) {
  return (
    <div className="app-shell">
      <div className="app-backdrop" aria-hidden="true" />
      <aside className="app-rail">
        <div className="brand-lockup">
          <span className="brand-mark">BT</span>
          <div>
            <strong>Bug Triage</strong>
            <p>Control room</p>
          </div>
        </div>

        <nav className="nav-rail">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Dashboard
          </NavLink>
          <NavLink to="/bugs" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Bugs
          </NavLink>
          <NavLink to="/analytics" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Analytics
          </NavLink>
          <NavLink
            to="/bugs/new"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Create bug
          </NavLink>
        </nav>

        <button type="button" className="theme-toggle" onClick={onThemeToggle} aria-label="Toggle theme">
          <span>{theme === 'light' ? 'Light mode' : 'Dark mode'}</span>
          <strong>{theme === 'light' ? 'Switch to dark' : 'Switch to light'}</strong>
        </button>

        <Card className="rail-card">
          <p className="eyebrow">Workspace state</p>
          <strong>Release-critical</strong>
          <span>Designed for dense triage sessions and quick release decisions.</span>
        </Card>
      </aside>

      <main className="app-main">
        <header className="app-topbar">
          <div className="topbar-copy">
            <p className="eyebrow">Production bug tracking</p>
            <h2>Severity-driven release orchestration</h2>
          </div>
          <div className="topbar-actions">
            <button type="button" className="button button-secondary theme-top-toggle" onClick={onThemeToggle}>
              {theme === 'light' ? 'Dark theme' : 'Light theme'}
            </button>
            {actions}
          </div>
        </header>
        <div className="app-content">{children}</div>
      </main>
    </div>
  );
}
