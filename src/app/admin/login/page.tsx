"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    const formData = new FormData(event.currentTarget);
    const result = await signIn("credentials", {
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      redirect: false,
    });
    setLoading(false);
    if (result?.error) {
      setError("Sign in failed. Check your credentials and confirm admin access is configured.");
      return;
    }
    router.push("/admin");
    router.refresh();
  };

  return <section className="admin-login-shell"><form className="admin-login-card" onSubmit={submit}>
    <span className="eyebrow">URBAN WHOLESALE / ADMIN</span>
    <h1>Welcome back.</h1>
    <p>Sign in with the configured administrator credentials. Access is disabled until the server environment is set up.</p>
    <div className="form-grid">
      <div className="field full"><label htmlFor="admin-email">Email address</label><input id="admin-email" name="email" type="email" autoComplete="username" required /></div>
      <div className="field full"><label htmlFor="admin-password">Password</label><input id="admin-password" name="password" type="password" autoComplete="current-password" required /></div>
    </div>
    {error && <p className="form-status error" role="alert">{error}</p>}
    <button className="button button-dark form-submit" type="submit" disabled={loading}>{loading ? "Signing in…" : "Sign in"} <ArrowRight size={15} /></button>
  </form></section>;
}
