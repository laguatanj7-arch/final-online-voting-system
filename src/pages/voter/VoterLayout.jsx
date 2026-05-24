import React from "react";
import { Shell } from "../../components/Layout";

const nav = [
  { href: "#/voter", label: "Vote", icon: "V" },
  { href: "#/voter/history", label: "History", icon: "H" },
  { href: "#/voter/profile", label: "Profile", icon: "P" }
];

export default function VoterLayout({ app, title, subtitle, children }) {
  return <Shell app={app} role="voter" title={title} subtitle={subtitle} nav={nav}>{children}</Shell>;
}
