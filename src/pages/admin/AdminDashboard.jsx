import React, { useEffect, useState } from "react";
import { EmptyState, LoadingBlock } from "../../components/Layout";
import { StatCard, StatusBadge, formatDate } from "../../components/DataViews";
import { api, asArray } from "../../services/api";
import AdminLayout from "./AdminLayout";

export default function AdminDashboard({ app }) {
  const [elections, setElections] = useState([]);
  const [votes, setVotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [electionData, voteData] = await Promise.all([
          api.get("/api/admin/elections"),
          api.get("/api/admin/votes")
        ]);
        setElections(asArray(electionData));
        setVotes(voteData || []);
      } catch (error) {
        app.handleError(error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [app]);

  const activeCount = elections.filter((election) => {
    const now = new Date();
    return now >= new Date(election.start_date) && now <= new Date(election.end_date);
  }).length;

  return (
    <AdminLayout app={app} title="Admin dashboard" subtitle="Monitor elections and voting activity.">
      {loading ? <LoadingBlock /> : (
        <>
          <section className="stats-grid">
            <StatCard label="Total elections" value={elections.length} note="Created in the system" />
            <StatCard label="Active elections" value={activeCount} note="Open right now" />
            <StatCard label="Total votes" value={votes.length} note="Recorded submissions" />
          </section>
          <section className="panel">
            <div className="section-head">
              <h2>Recent elections</h2>
              <a className="text-button" href="#/admin/elections">Manage</a>
            </div>
            {elections.length === 0 ? <EmptyState title="No elections yet" message="Create the first election from the elections page." /> : (
              <div className="record-list">
                {elections.slice(0, 5).map((election) => (
                  <div className="record-row" key={election.id}>
                    <span>
                      <strong>{election.title}</strong>
                      <small>{formatDate(election.start_date)} to {formatDate(election.end_date)}</small>
                    </span>
                    <StatusBadge start={election.start_date} end={election.end_date} />
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </AdminLayout>
  );
}
