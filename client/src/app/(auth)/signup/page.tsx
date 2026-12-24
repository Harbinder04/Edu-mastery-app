"use client";

import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { FaGoogle } from "react-icons/fa";
import AuthFrame from "@/components/auth-frame";

export default function Signup() {
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        router.push("/dashboard");
      } else {
        const data = await response.json();
        setError(data.message ?? "We couldn’t create your account. Please try again.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthFrame title="Make a start." description="Create an account to start learning with EduMastery.">
      <form className="grid gap-4" onSubmit={handleSubmit}>
        <label className="field" htmlFor="name">
          Name
          <input className="input" id="name" name="name" autoComplete="name" placeholder="Your name" value={formData.name} onChange={event => setFormData({ ...formData, name: event.target.value })} required />
        </label>
        <label className="field" htmlFor="email">
          Email
          <input className="input" type="email" id="email" name="email" autoComplete="email" placeholder="you@example.com" value={formData.email} onChange={event => setFormData({ ...formData, email: event.target.value })} required />
        </label>
        <label className="field" htmlFor="password">
          Password
          <input className="input" type="password" id="password" name="password" autoComplete="new-password" placeholder="Choose a password" value={formData.password} onChange={event => setFormData({ ...formData, password: event.target.value })} required />
        </label>
        {error && <p className="inline-alert" role="alert">{error}</p>}
        <button className="button button-brand mt-1 w-full" type="submit" disabled={submitting}>
          {submitting ? "Creating account…" : "Create account"} <ArrowRight size={17} aria-hidden="true" />
        </button>
      </form>
      <div className="my-5 flex items-center gap-3 text-xs font-semibold text-muted before:flex-1 before:border-t before:border-line after:flex-1 after:border-t after:border-line">or</div>
      <button type="button" className="button button-outline w-full" onClick={() => signIn("google", { callbackUrl: "/dashboard" })}><FaGoogle aria-hidden="true" /> Continue with Google</button>
      <p className="mt-6 text-center text-sm text-muted">Already have an account? <Link href="/signin" className="text-link">Sign in</Link></p>
    </AuthFrame>
  );
}
