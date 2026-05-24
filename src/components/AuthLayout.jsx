import React from "react";

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <main className="auth-page">
      <section className="auth-visual" aria-hidden="true">
        <div className="ballot-card">
          <span className="brand-mark large">FV</span>
          <h2>Final Voting System</h2>
          <p>Secure role-based access for voters and administrators.</p>
          <div className="ballot-lines">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      </section>
      <section className="auth-panel">
        <div className="form-card">
          <p className="eyebrow">Welcome</p>
          <h1>{title}</h1>
          <p>{subtitle}</p>
          {children}
        </div>
      </section>
    </main>
  );
}
