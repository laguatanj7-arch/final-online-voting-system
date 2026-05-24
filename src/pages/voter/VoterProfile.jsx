import React, { useEffect, useState } from "react";
import { LoadingBlock } from "../../components/Layout";
import { TextArea, TextField } from "../../components/Forms";
import { api } from "../../services/api";
import VoterLayout from "./VoterLayout";

export default function VoterProfile({ app }) {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ phone: "", address: "" });
  const [passwordForm, setPasswordForm] = useState({
    current_password: "",
    new_password: "",
    confirm_password: ""
  });
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await api.get("/api/users/profile");
        setProfile(data);
        setForm({ phone: data.phone || "", address: data.address || "" });
      } catch (error) {
        app.handleError(error);
      }
    }
    loadProfile();
  }, [app]);

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const updatePassword = (event) => setPasswordForm({ ...passwordForm, [event.target.name]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await api.put("/api/users/profile", form);
      app.showMessage("Profile updated.");
    } catch (error) {
      app.handleError(error);
    } finally {
      setSaving(false);
    }
  };

  const submitPassword = async (event) => {
    event.preventDefault();
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      app.showMessage("New password and confirmation do not match.");
      return;
    }

    setChangingPassword(true);
    try {
      await api.put("/api/users/password", passwordForm);
      setPasswordForm({ current_password: "", new_password: "", confirm_password: "" });
      app.showMessage("Password changed.");
    } catch (error) {
      app.handleError(error);
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <VoterLayout app={app} title="Profile" subtitle="Manage your voter information and account security.">
      {!profile ? <section className="panel narrow"><LoadingBlock /></section> : (
        <div className="profile-grid">
          <section className="panel profile-hero-panel">
            <div className="profile-hero">
              <span className="profile-avatar" aria-hidden="true">{(profile.username || "V").slice(0, 1).toUpperCase()}</span>
              <div>
                <p className="eyebrow">Voter Profile</p>
                <h2>{profile.username}</h2>
                <span className="badge voted">{profile.role}</span>
              </div>
            </div>
            <div className="profile-detail-list">
              <div>
                <small>Phone</small>
                <strong>{profile.phone || "Not set"}</strong>
              </div>
              <div>
                <small>Address</small>
                <strong>{profile.address || "Not set"}</strong>
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="section-head">
              <h2>Contact details</h2>
            </div>
            <form className="stack" onSubmit={submit}>
              <TextField label="Phone" name="phone" value={form.phone} onChange={update} required />
              <TextArea label="Address" name="address" value={form.address} onChange={update} rows="4" required />
              <button className="primary" type="submit" disabled={saving}>{saving ? "Saving..." : "Save changes"}</button>
            </form>
          </section>

          <section className="panel">
            <div className="section-head">
              <h2>Change password</h2>
            </div>
            <form className="stack" onSubmit={submitPassword}>
              <TextField label="Current password" name="current_password" type="password" value={passwordForm.current_password} onChange={updatePassword} required />
              <TextField label="New password" name="new_password" type="password" value={passwordForm.new_password} onChange={updatePassword} minLength="8" required />
              <TextField label="Confirm new password" name="confirm_password" type="password" value={passwordForm.confirm_password} onChange={updatePassword} minLength="8" required />
              <button className="primary" type="submit" disabled={changingPassword}>
                {changingPassword ? "Changing..." : "Change password"}
              </button>
            </form>
          </section>
        </div>
      )}
    </VoterLayout>
  );
}
