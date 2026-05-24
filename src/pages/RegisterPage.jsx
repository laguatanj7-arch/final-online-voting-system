import React, { useState } from "react";
import AuthLayout from "../components/AuthLayout";
import { api } from "../services/api";
import { TextArea, TextField } from "../components/Forms";

export default function RegisterPage({ app }) {
  const [form, setForm] = useState({ username: "", password: "", phone: "", address: "" });
  const [loading, setLoading] = useState(false);

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      await api.post("/api/auth/register", form);
      app.showMessage("Account created. You can sign in now.");
      window.location.hash = "#/login";
    } catch (error) {
      app.handleError(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create voter account" subtitle="Register your voter account to access available elections.">
      <form className="stack" onSubmit={submit}>
        <TextField label="Username" name="username" value={form.username} onChange={update} minLength="4" maxLength="50" required />
        <TextField label="Password" name="password" type="password" value={form.password} onChange={update} minLength="8" required />
        <TextField label="Phone" name="phone" value={form.phone} onChange={update} required />
        <TextArea label="Address" name="address" value={form.address} onChange={update} rows="3" required />
        <button className="primary" type="submit" disabled={loading}>{loading ? "Creating..." : "Create account"}</button>
      </form>
      <p className="switch-link">Already registered? <a href="#/login">Sign in</a></p>
    </AuthLayout>
  );
}
