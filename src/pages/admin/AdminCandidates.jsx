import React, { useEffect, useState } from "react";
import { EmptyState } from "../../components/Layout";
import { SelectField, TextField } from "../../components/Forms";
import { api, asArray } from "../../services/api";
import AdminLayout from "./AdminLayout";

export default function AdminCandidates({ app }) {
  const [elections, setElections] = useState([]);
  const [listElection, setListElection] = useState("");
  const [candidates, setCandidates] = useState([]);
  const [form, setForm] = useState({ election_id: "", name: "", position: "" });
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [positionFilter, setPositionFilter] = useState("all");

  useEffect(() => {
    async function loadElections() {
      try {
        const data = await api.get("/api/admin/elections");
        const electionList = asArray(data);
        setElections(electionList);
        if (electionList[0]) {
          setListElection(String(electionList[0].id));
          setForm((current) => ({ ...current, election_id: String(electionList[0].id) }));
        }
      } catch (error) {
        app.handleError(error);
      }
    }
    loadElections();
  }, [app]);

  useEffect(() => {
    if (!listElection) return;
    setPositionFilter("all");
    loadCandidates(listElection);
  }, [listElection]);

  useEffect(() => {
    if (positionFilter === "all") return;
    const hasPosition = candidates.some((candidate) => (candidate.position || "Unassigned") === positionFilter);
    if (!hasPosition) setPositionFilter("all");
  }, [candidates, positionFilter]);

  const loadCandidates = async (electionId) => {
    try {
      const data = await api.get(`/api/candidates/${electionId}`);
      setCandidates(data || []);
    } catch (error) {
      app.handleError(error);
      setCandidates([]);
    }
  };

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const startEdit = (candidate) => {
    setEditingId(candidate.id);
    setForm({
      election_id: String(candidate.election_id || listElection),
      name: candidate.name || "",
      position: candidate.position || ""
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({ election_id: form.election_id || listElection, name: "", position: "" });
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!form.election_id) {
      app.showMessage("Please create or choose an election first.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        election_id: Number(form.election_id),
        name: form.name,
        position: form.position
      };

      if (editingId) {
        await api.put(`/api/candidates/${editingId}`, payload);
        app.showMessage("Candidate updated.");
      } else {
        await api.post("/api/candidates", payload);
        app.showMessage("Candidate added.");
      }

      cancelEdit();
      if (String(form.election_id) === String(listElection)) {
        loadCandidates(listElection);
      } else if (!listElection) {
        setListElection(String(form.election_id));
      }
    } catch (error) {
      app.handleError(error);
    } finally {
      setSaving(false);
    }
  };

  const deleteCandidate = async (candidate) => {
    const confirmed = window.confirm(`Delete "${candidate.name}"? Any votes for this candidate will also be deleted.`);
    if (!confirmed) return;

    try {
      await api.delete(`/api/candidates/${candidate.id}`);
      app.showMessage("Candidate deleted.");
      if (editingId === candidate.id) cancelEdit();
      loadCandidates(listElection);
    } catch (error) {
      app.handleError(error);
    }
  };

  const positions = Array.from(
    new Set(candidates.map((candidate) => candidate.position || "Unassigned"))
  ).sort((a, b) => a.localeCompare(b));

  const filteredCandidates = positionFilter === "all"
    ? candidates
    : candidates.filter((candidate) => (candidate.position || "Unassigned") === positionFilter);

  const selectedElectionTitle = elections.find((election) => String(election.id) === String(listElection))?.title;

  return (
    <AdminLayout app={app} title="Candidates" subtitle="Add candidates under a selected election.">
      <div className="two-column">
        <section className="panel">
          <h2>{editingId ? "Update candidate" : "Add candidate"}</h2>
          <form className="stack" onSubmit={submit}>
            <SelectField label="Election" name="election_id" value={form.election_id} onChange={update} required>
              <option value="">Choose election</option>
              {elections.map((election) => <option key={election.id} value={election.id}>{election.title}</option>)}
            </SelectField>
            <TextField label="Candidate name" name="name" value={form.name} onChange={update} maxLength="100" required />
            <TextField label="Position" name="position" value={form.position} onChange={update} maxLength="100" required />
            <div className="form-actions">
              <button className="primary" type="submit" disabled={saving}>
                {saving ? "Saving..." : editingId ? "Update candidate" : "Add candidate"}
              </button>
              {editingId && <button className="ghost" type="button" onClick={cancelEdit}>Cancel</button>}
            </div>
          </form>
        </section>
        <section className="panel candidate-list-panel">
          <div className="candidate-list-hero">
            <div>
              <p className="eyebrow">Candidate List</p>
              <h2>{selectedElectionTitle || "Choose an election"}</h2>
              <p className="muted">
                {candidates.length} candidate{candidates.length === 1 ? "" : "s"} across {positions.length} position{positions.length === 1 ? "" : "s"}.
              </p>
            </div>
            <button className="ghost" type="button" onClick={() => listElection && loadCandidates(listElection)}>Refresh</button>
          </div>
          <div className="candidate-toolbar">
            <label className="field compact-field">
              View election
              <select value={listElection} onChange={(event) => setListElection(event.target.value)}>
                <option value="">Choose election</option>
                {elections.map((election) => (
                  <option key={election.id} value={election.id}>{election.title}</option>
                ))}
              </select>
            </label>
            <label className="field compact-field">
              Filter by position
              <select value={positionFilter} onChange={(event) => setPositionFilter(event.target.value)}>
                <option value="all">All positions</option>
                {positions.map((position) => (
                  <option key={position} value={position}>{position}</option>
                ))}
              </select>
            </label>
            <div className="position-filter-pills" aria-label="Position filters">
              <button
                className={`filter-pill ${positionFilter === "all" ? "active" : ""}`}
                type="button"
                onClick={() => setPositionFilter("all")}
              >
                All
                <span>{candidates.length}</span>
              </button>
              {positions.map((position) => {
                const count = candidates.filter((candidate) => (candidate.position || "Unassigned") === position).length;
                return (
                  <button
                    className={`filter-pill ${positionFilter === position ? "active" : ""}`}
                    key={position}
                    type="button"
                    onClick={() => setPositionFilter(position)}
                  >
                    {position}
                    <span>{count}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="candidate-grid">
            {candidates.length === 0 && <EmptyState title="No candidates" message="Candidates for the selected election will appear here." />}
            {candidates.length > 0 && filteredCandidates.length === 0 && <EmptyState title="No match" message="No candidates are listed for this position yet." />}
            {filteredCandidates.map((candidate) => (
              <article className="candidate-card static" key={candidate.id}>
                <div className="candidate-main">
                  <span className="candidate-avatar" aria-hidden="true">{(candidate.name || "?").slice(0, 1).toUpperCase()}</span>
                  <div className="candidate-text">
                    <strong>{candidate.name}</strong>
                    <small>{candidate.position || "Unassigned"}</small>
                  </div>
                </div>
                <div className="row-actions">
                  <button className="ghost small-action" type="button" onClick={() => startEdit(candidate)}>Edit</button>
                  <button className="danger small-action" type="button" onClick={() => deleteCandidate(candidate)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
