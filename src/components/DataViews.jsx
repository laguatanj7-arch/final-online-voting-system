import React from "react";

export function StatCard({ label, value, note }) {
  return (
    <article className="stat-card">
      <span>{label}</span>
      <strong>{value}</strong>
      {note && <small>{note}</small>}
    </article>
  );
}

export function StatusBadge({ start, end, forceActive = false }) {
  if (forceActive) {
    return <span className="badge active">Active</span>;
  }

  const now = new Date();
  const starts = new Date(start);
  const ends = new Date(end);
  let label = "Upcoming";
  let className = "badge pending";
  if (now >= starts && now <= ends) {
    label = "Active";
    className = "badge active";
  }
  if (now > ends) {
    label = "Closed";
    className = "badge closed";
  }
  return <span className={className}>{label}</span>;
}

export function formatDate(value) {
  if (!value) return "-";
  const date = new Date(String(value).replace(" ", "T"));
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}
