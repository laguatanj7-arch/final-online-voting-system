import React, { useEffect, useState } from "react";
import { EmptyState, LoadingBlock } from "../../components/Layout";
import { formatDate } from "../../components/DataViews";
import { api } from "../../services/api";
import VoterLayout from "./VoterLayout";

export default function VoterHistory({ app }) {
  const [votes, setVotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadVotes() {
      try {
        const data = await api.get(`/api/votes/user/${app.session?.user?.id}`);
        setVotes(data || []);
      } catch (error) {
        app.handleError(error);
      } finally {
        setLoading(false);
      }
    }
    loadVotes();
  }, [app]);

  const groupedVotes = votes.reduce((groups, vote) => {
    const key = vote.election_id || vote.election_title;
    if (!groups[key]) {
      groups[key] = {
        electionId: vote.election_id,
        electionTitle: vote.election_title,
        timestamp: vote.timestamp,
        votes: []
      };
    }
    groups[key].votes.push(vote);
    if (new Date(vote.timestamp) < new Date(groups[key].timestamp)) {
      groups[key].timestamp = vote.timestamp;
    }
    return groups;
  }, {});

  return (
    <VoterLayout app={app} title="Vote history" subtitle="Review the votes recorded for your account.">
      <section className="history-stack">
        {loading ? <LoadingBlock /> : votes.length === 0 ? (
          <EmptyState title="No votes recorded" message="Your submitted votes will appear here." />
        ) : (
          Object.values(groupedVotes).map((group) => (
            <article className="panel history-card" key={group.electionId || group.electionTitle}>
              <div className="section-head">
                <div>
                  <h2>{group.electionTitle}</h2>
                  <p className="muted">Submitted {formatDate(group.timestamp)}</p>
                </div>
                <span className="badge voted">Voted</span>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Position</th>
                      <th>Candidate</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {group.votes.map((vote) => (
                      <tr key={vote.id}>
                        <td>{vote.position}</td>
                        <td>{vote.candidate_name}</td>
                        <td>{formatDate(vote.timestamp)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          ))
        )}
      </section>
    </VoterLayout>
  );
}
