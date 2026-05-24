import React from "react";
import { Shell } from "../../components/Layout";

const nav = [
  { href: "#/admin", label: "Dashboard", icon: "D" },
  { href: "#/admin/elections", label: "Elections", icon: "E" },
  { href: "#/admin/candidates", label: "Candidates", icon: "C" },
  { href: "#/admin/reports", label: "Reports", icon: "R" }
];

export default function AdminLayout({ app, title, subtitle, children }) {
  return <Shell app={app} role="admin" title={title} subtitle={subtitle} nav={nav}>{children}</Shell>;
}
