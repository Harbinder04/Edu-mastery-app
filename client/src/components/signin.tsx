"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { FaGoogle } from "react-icons/fa";
import { toast } from "sonner";
import AuthFrame from "@/components/auth-frame";

export default function Signin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [checkingPassword, setCheckingPassword] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email || !password || checkingPassword) return;

    setError("");
    setCheckingPassword(true);
    const toastId = toast.loading("Signing in…");
    try {
      const result = await signIn("credentials", { email, password, redirect: false });
      if (!result?.ok || result.error) {
        setError("We couldn’t sign you in. Check your email and password and try again.");
        return;
      }
      toast.success("Signed in");
      router.push("/dashboard");
    } catch {
      setError("We couldn’t sign you in. Please try again.");
    } finally {
      toast.dismiss(toastId);
      setCheckingPassword(false);
    }
  }

  return (
    <AuthFrame title="Welcome back." description="Sign in to continue learning with EduMastery.">
      <form onSubmit={handleSubmit} className="grid gap-4">
        <label className="field" htmlFor="email">
          Email
          <input className="input" type="email" id="email" name="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={event => setEmail(event.target.value)} required />
        </label>
        <div className="field">
          <label htmlFor="password">Password</label>
          <div className="relative">
            <input className="input pr-12" type={passwordVisible ? "text" : "password"} id="password" name="password" autoComplete="current-password" placeholder="Enter your password" value={password} onChange={event => setPassword(event.target.value)} required />
            <button type="button" className="absolute inset-y-1 right-1 grid w-10 place-items-center rounded-md text-muted hover:text-brand" aria-label={passwordVisible ? "Hide password" : "Show password"} onClick={() => setPasswordVisible(visible => !visible)}>
              {passwordVisible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>
        {error && <p className="inline-alert" role="alert">{error}</p>}
        <button type="submit" className="button button-brand mt-1 w-full" disabled={!email || !password || checkingPassword}>
          {checkingPassword ? "Signing in…" : "Sign in"} <ArrowRight size={17} aria-hidden="true" />
        </button>
      </form>
      <div className="my-5 flex items-center gap-3 text-xs font-semibold text-muted before:flex-1 before:border-t before:border-line after:flex-1 after:border-t after:border-line">or</div>
      <button type="button" className="button button-outline w-full" onClick={() => signIn("google")}><FaGoogle aria-hidden="true" /> Continue with Google</button>
      <p className="mt-6 text-center text-sm text-muted">New here? <Link href="/signup" className="text-link">Create an account</Link></p>
    </AuthFrame>
  );
}
