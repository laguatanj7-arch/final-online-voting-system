import React, { useEffect, useState } from "react";
import { EmptyState, LoadingBlock } from "../../components/Layout";
import { StatusBadge, formatDate } from "../../components/DataViews";
import { api, asArray } from "../../services/api";
import VoterLayout from "./VoterLayout";

export default function VoterDashboard({ app }) {
  const [elections, setElections] = useState([]);
  const [selected, setSelected] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidates, setSelectedCandidates] = useState({});
  const [votedElectionIds, setVotedElectionIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);

  useEffect(() => {
    loadElections();
  }, []);

  const loadElections = async () => {
    setLoading(true);
    try {
      const [electionData, voteData] = await Promise.all([
        api.get("/api/elections"),
        api.get(`/api/votes/user/${app.session?.user?.id}`)
      ]);
      const electionList = asArray(electionData);
      const votedIds = new Set((voteData || []).map((vote) => Number(vote.election_id)));
      const availableElection = electionList.find((election) => !votedIds.has(Number(election.id)));

      setElections(electionList);
      setVotedElectionIds(votedIds);
      if (availableElection) {
        selectElection(availableElection);
      } else {
        setSelected(null);
        setCandidates([]);
        setSelectedCandidates({});
      }
    } catch (error) {
      app.handleError(error);
    } finally {
      setLoading(false);
    }
  };

  const selectElection = async (election) => {
    if (votedElectionIds.has(Number(election.id))) {
      app.showMessage("You already voted in this election.");
      return;
    }

    setSelected(election);
    setSelectedCandidates({});
    try {
      const data = await api.get(`/api/candidates/${election.id}`);
      setCandidates(data || []);
    } catch (error) {
      app.handleError(error);
      setCandidates([]);
    }
  };

  const castVote = async () => {
    const votes = Object.values(selectedCandidates)
      .filter(Boolean)
      .map((candidateId) => ({ candidate_id: Number(candidateId) }));

    if (!selected || votes.length === 0) {
      app.showMessage("Please choose at least one candidate.");
      return;
    }

    if (selectedCount !== positionCount) {
      app.showMessage("Please choose one candidate for every position.");
      return;
    }

    setVoting(true);
    try {
      await api.post("/api/votes/cast", {
        election_id: Number(selected.id),
        votes
      });
      app.showMessage("Vote submitted successfully.");
      setVotedElectionIds(new Set([...votedElectionIds, Number(selected.id)]));
      window.location.hash = "#/voter/history";
    } catch (error) {
      app.handleError(error);
    } finally {
      setVoting(false);
    }
  };

  const candidatesByPosition = candidates.reduce((groups, candidate) => {
    const position = candidate.position || "Unassigned";
    if (!groups[position]) groups[position] = [];
    groups[position].push(candidate);
    return groups;
  }, {});
  const positionCount = Object.keys(candidatesByPosition).length;
  const selectedCount = Object.values(selectedCandidates).filter(Boolean).length;

  return (
    <VoterLayout app={app} title="Cast your vote" subtitle="Choose one candidate per position.">
      {loading ? <LoadingBlock /> : (
        <div className="two-column">
          <section className="panel">
            <div className="section-head">
              <h2>Elections</h2>
              <button className="ghost" type="button" onClick={loadElections}>Refresh</button>
            </div>
            <div className="record-list">
              {elections.length === 0 && <EmptyState title="No elections yet" message="Please check again once an admin has created an election." />}
              {elections.map((election) => {
                const hasVoted = votedElectionIds.has(Number(election.id));
                return (
                  <button
                    key={election.id}
                    className={`record-button ${selected?.id === election.id ? "selected" : ""} ${hasVoted ? "locked" : ""}`}
                    type="button"
                    disabled={hasVoted}
                    onClick={() => selectElection(election)}
                  >
                    <span>
                      <strong>{election.title}</strong>
                      <small>{formatDate(election.start_date)} to {formatDate(election.end_date)}</small>
                    </span>
                    {hasVoted ? <span className="badge voted">Voted</span> : <StatusBadge start={election.start_date} end={election.end_date} forceActive />}
                  </button>
                );
              })}
            </div>
          </section>
          <section className="panel">
            <div className="section-head">
              <h2>{selected ? selected.title : "Candidates"}</h2>
              {selected && <StatusBadge start={selected.start_date} end={selected.end_date} forceActive />}
            </div>
            {selected?.description && <p className="muted">{selected.description}</p>}
            {!selected && <EmptyState title="No available election" message="All elections listed for your account are marked as voted." />}
            <div className="position-stack">
              {selected && candidates.length === 0 && <EmptyState title="No candidates listed" message="Select another election or wait for admin updates." />}
              {Object.entries(candidatesByPosition).map(([position, positionCandidates]) => (
                <section className="position-group" key={position}>
                  <div className="position-head">
                    <h3>{position}</h3>
                    <span>Choose 1 only</span>
                  </div>
                  <div className="candidate-grid">
                    {positionCandidates.map((candidate) => (
                      <label key={candidate.id} className={`candidate-card ${String(selectedCandidates[position]) === String(candidate.id) ? "checked" : ""}`}>
                        <input
                          type="radio"
                          name={`candidate-${position}`}
                          value={candidate.id}
                          checked={String(selectedCandidates[position]) === String(candidate.id)}
                          onChange={(event) => setSelectedCandidates({
                            ...selectedCandidates,
                            [position]: event.target.value
                          })}
                        />
                        <span>
                          <strong>{candidate.name}</strong>
                          <small>{candidate.position}</small>
                        </span>
                      </label>
                    ))}
                  </div>
                </section>
              ))}
            </div>
            <button className="primary wide-action" type="button" onClick={castVote} disabled={voting || !selected || selectedCount !== positionCount}>
              {voting ? "Submitting..." : `Submit vote${positionCount > 1 ? ` (${selectedCount}/${positionCount})` : ""}`}
            </button>
          </section>
        </div>
      )}
    </VoterLayout>
  );
}
