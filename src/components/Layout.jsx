import React from "react";

export function Shell({ app, role, title, subtitle, nav, children }) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href={role === "admin" ? "#/admin" : "#/voter"} aria-label="Final Voting System home">
          <span className="brand-mark">FV</span>
          <span>
            <strong>Final Voting</strong>
            <small>{role === "admin" ? "Admin panel" : "Voter portal"}</small>
          </span>
        </a>
        <nav className="nav-list" aria-label={`${role} navigation`}>
          {nav.map((item) => (
            <a key={item.href} className={window.location.hash === item.href ? "active" : ""} href={item.href}>
              <span>{item.icon}</span>
              {item.label}
            </a>
          ))}
        </nav>
        <button className="ghost full-width" type="button" onClick={app.auth.logout}>Sign out</button>
      </aside>
      <main className="main-panel">
        <header className="page-header">
          <div>
            <p className="eyebrow">{role === "admin" ? "Management" : "Election access"}</p>
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <div className="user-pill">
            <span>{app.session?.user?.username || "User"}</span>
            <strong>{role}</strong>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}

export function EmptyState({ title, message }) {
  return (
    <div className="empty-state">
      <strong>{title}</strong>
      <p>{message}</p>
    </div>
  );
}

export function LoadingBlock() {
  return <div className="empty-state">Loading records...</div>;
}
