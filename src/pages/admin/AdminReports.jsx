import React, { useEffect, useState } from "react";
import { EmptyState, LoadingBlock } from "../../components/Layout";
import { StatCard, formatDate } from "../../components/DataViews";
import { api } from "../../services/api";
import AdminLayout from "./AdminLayout";

export default function AdminReports({ app }) {
  const [voteCount, setVoteCount] = useState([]);
  const [turnout, setTurnout] = useState([]);
  const [votes, setVotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedElection, setSelectedElection] = useState("all");

  const loadReports = async () => {
    setLoading(true);
    try {
      const [counts, turnoutData, voteData] = await Promise.all([
        api.get("/api/reports/vote-count"),
        api.get("/api/reports/turnout"),
        api.get("/api/admin/votes")
      ]);
      setVoteCount(counts || []);
      setTurnout(turnoutData || []);
      setVotes(voteData || []);
    } catch (error) {
      app.handleError(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const voteCountByElection = voteCount.reduce((groups, row) => {
    const title = row.election_title || "Untitled election";
    if (!groups[title]) {
      groups[title] = {
        electionTitle: title,
        rows: [],
        totalVotes: 0
      };
    }
    groups[title].rows.push(row);
    groups[title].totalVotes += Number(row.total_votes || 0);
    return groups;
  }, {});

  const reportGroups = Object.values(voteCountByElection);
  const visibleReportGroups = selectedElection === "all"
    ? reportGroups
    : reportGroups.filter((group) => group.electionTitle === selectedElection);
  const totalVotes = votes.length;
  const totalCandidates = voteCount.length;
  const averageTurnout = turnout.length
    ? Math.round(turnout.reduce((sum, row) => sum + Number.parseFloat(row.turnout_percentage || 0), 0) / turnout.length)
    : 0;

  return (
    <AdminLayout app={app} title="Reports" subtitle="Review vote totals, turnout, and recent voting activity.">
      {loading ? <section className="panel"><LoadingBlock /></section> : (
        <div className="report-page">
          <div className="report-topbar">
            <div>
              <p className="eyebrow">Election Reports</p>
              <h2>Voting overview</h2>
              <p className="muted">A cleaner summary of the current election records.</p>
            </div>
            <button className="ghost" type="button" onClick={loadReports}>Refresh</button>
          </div>

          <section className="stats-grid">
            <StatCard label="Total votes" value={totalVotes} note="Submitted records" />
            <StatCard label="Candidates" value={totalCandidates} note="Included in vote count" />
            <StatCard label="Avg. turnout" value={`${averageTurnout}%`} note="Across listed elections" />
          </section>

          <section className="report-layout">
            <div className="report-main">
              <section className="panel">
                <div className="report-filter-head">
                  <div>
                    <h2>Vote count by election</h2>
                    <p className="muted">Filter the list when there are many elections.</p>
                  </div>
                  <label className="field compact-field">
                    Election
                    <select value={selectedElection} onChange={(event) => setSelectedElection(event.target.value)}>
                      <option value="all">All elections</option>
                      {reportGroups.map((group) => (
                        <option key={group.electionTitle} value={group.electionTitle}>{group.electionTitle}</option>
                      ))}
                    </select>
                  </label>
                </div>
                {voteCount.length === 0 ? <EmptyState title="No report data" message="Add candidates and votes to populate this report." /> : (
                  <div className="report-stack">
                    {visibleReportGroups.map((group) => (
                      <article className="report-card clean-report-card" key={group.electionTitle}>
                        <div className="report-card-head">
                          <div>
                            <h3>{group.electionTitle}</h3>
                            <p className="muted">{group.rows.length} candidate{group.rows.length === 1 ? "" : "s"} recorded</p>
                          </div>
                          <span className="badge active">{group.totalVotes} votes</span>
                        </div>
                        <div className="candidate-result-list">
                          {group.rows.map((row, index) => {
                            const votesForCandidate = Number(row.total_votes || 0);
                            const percent = group.totalVotes > 0 ? Math.round((votesForCandidate / group.totalVotes) * 100) : 0;
                            return (
                              <div className="candidate-result-row" key={`${row.election_title}-${row.candidate_name}-${index}`}>
                                <div className="candidate-result-info">
                                  <strong>{row.candidate_name}</strong>
                                  <small>{row.position || "Unassigned"}</small>
                                </div>
                                <div className="result-meter" aria-label={`${percent}% of votes`}>
                                  <span style={{ width: `${percent}%` }} />
                                </div>
                                <strong className="result-count">{votesForCandidate}</strong>
                              </div>
                            );
                          })}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </div>

            <aside className="report-side">
              <section className="panel">
                <div className="section-head">
                  <h2>Turnout</h2>
                </div>
                <div className="turnout-list">
                  {turnout.length === 0 && <EmptyState title="No turnout data" message="Election turnout appears after elections are created." />}
                  {turnout.map((row) => {
                    const percent = Number.parseFloat(row.turnout_percentage || 0);
                    return (
                      <div className="turnout-card" key={row.election}>
                        <div>
                          <strong>{row.election}</strong>
                          <small>{row.users_voted} of {row.total_users} voters</small>
                        </div>
                        <div className="turnout-meter">
                          <span style={{ width: `${Math.min(percent, 100)}%` }} />
                        </div>
                        <span className="badge active">{row.turnout_percentage}</span>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="panel">
                <div className="section-head">
                  <h2>Recent votes</h2>
                </div>
                <div className="recent-vote-list">
                  {votes.length === 0 && <EmptyState title="No votes yet" message="Submitted vote records will appear here." />}
                  {votes.slice(0, 8).map((vote) => (
                    <div className="recent-vote-row" key={vote.id}>
                      <div>
                        <strong>Vote #{vote.id}</strong>
                        <small>User {vote.user_id} | Election {vote.election_id} | Candidate {vote.candidate_id}</small>
                      </div>
                      <time>{formatDate(vote.timestamp)}</time>
                    </div>
                  ))}
                </div>
              </section>
            </aside>
          </section>
        </div>
      )}
    </AdminLayout>
  );
}
