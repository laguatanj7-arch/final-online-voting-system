import React, { useState } from "react";
import AuthLayout from "../components/AuthLayout";
import { TextField } from "../components/Forms";

export default function LoginPage({ app }) {
  const [form, setForm] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      await app.auth.login(form);
      app.showMessage("Login successful.");
    } catch (error) {
      app.handleError(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Sign in" subtitle="Use your admin or voter account to continue.">
      <form className="stack" onSubmit={submit}>
        <TextField label="Username" name="username" value={form.username} onChange={update} required />
        <TextField label="Password" name="password" type="password" value={form.password} onChange={update} required />
        <button className="primary" type="submit" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
      </form>
      <p className="switch-link">No account yet? <a href="#/register">Create voter account</a></p>
    </AuthLayout>
  );
}
