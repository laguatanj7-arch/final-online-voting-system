import React, { useEffect, useState } from "react";
import { EmptyState } from "../../components/Layout";
import { TextArea, TextField } from "../../components/Forms";
import { StatusBadge, formatDate } from "../../components/DataViews";
import { api, asArray } from "../../services/api";
import AdminLayout from "./AdminLayout";

const emptyForm = { title: "", description: "", start_date: "", end_date: "" };

function toApiDate(value) {
  return value ? `${value.replace("T", " ")}:00` : "";
}

function toInputDate(value) {
  return value ? String(value).replace(" ", "T").slice(0, 16) : "";
}

export default function AdminElections({ app }) {
  const [form, setForm] = useState(emptyForm);
  const [elections, setElections] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadElections = async () => {
    try {
      const data = await api.get("/api/admin/elections");
      setElections(asArray(data));
    } catch (error) {
      app.handleError(error);
    }
  };

  useEffect(() => {
    loadElections();
  }, []);

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const startEdit = (election) => {
    setEditingId(election.id);
    setForm({
      title: election.title || "",
      description: election.description || "",
      start_date: toInputDate(election.start_date),
      end_date: toInputDate(election.end_date)
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        description: form.description,
        start_date: toApiDate(form.start_date),
        end_date: toApiDate(form.end_date)
      };

      if (editingId) {
        await api.put(`/api/elections/${editingId}`, payload);
        app.showMessage("Election updated.");
      } else {
        await api.post("/api/elections", payload);
        app.showMessage("Election created.");
      }

      setForm(emptyForm);
      setEditingId(null);
      loadElections();
    } catch (error) {
      app.handleError(error);
    } finally {
      setSaving(false);
    }
  };

  const deleteElection = async (election) => {
    const confirmed = window.confirm(`Delete "${election.title}"? This also deletes its candidates and votes.`);
    if (!confirmed) return;

    try {
      await api.delete(`/api/elections/${election.id}`);
      app.showMessage("Election deleted.");
      if (editingId === election.id) cancelEdit();
      loadElections();
    } catch (error) {
      app.handleError(error);
    }
  };

  return (
    <AdminLayout app={app} title="Elections" subtitle="Create and review election schedules.">
      <div className="two-column">
        <section className="panel">
          <h2>{editingId ? "Update election" : "Create election"}</h2>
          <form className="stack" onSubmit={submit}>
            <TextField label="Title" name="title" value={form.title} onChange={update} maxLength="100" required />
            <TextArea label="Description" name="description" value={form.description} onChange={update} rows="4" />
            <TextField label="Start date" name="start_date" type="datetime-local" value={form.start_date} onChange={update} required />
            <TextField label="End date" name="end_date" type="datetime-local" value={form.end_date} onChange={update} required />
            <div className="form-actions">
              <button className="primary" type="submit" disabled={saving}>
                {saving ? "Saving..." : editingId ? "Update election" : "Create election"}
              </button>
              {editingId && <button className="ghost" type="button" onClick={cancelEdit}>Cancel</button>}
            </div>
          </form>
        </section>
        <section className="panel">
          <div className="section-head">
            <h2>All elections</h2>
            <button className="ghost" type="button" onClick={loadElections}>Refresh</button>
          </div>
          <div className="record-list">
            {elections.length === 0 && <EmptyState title="No elections yet" message="Created elections will appear here." />}
            {elections.map((election) => (
              <div className="record-row" key={election.id}>
                <span>
                  <strong>{election.title}</strong>
                  <small>{formatDate(election.start_date)} to {formatDate(election.end_date)}</small>
                </span>
                <div className="row-actions">
                  <StatusBadge start={election.start_date} end={election.end_date} />
                  <button className="ghost small-action" type="button" onClick={() => startEdit(election)}>Edit</button>
                  <button className="danger small-action" type="button" onClick={() => deleteElection(election)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
