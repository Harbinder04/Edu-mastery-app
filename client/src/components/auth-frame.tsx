import { Braces } from "lucide-react";
import type { ReactNode } from "react";

export default function AuthFrame({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <main className="site-shell grid justify-items-center py-8 sm:py-16" aria-labelledby="auth-title">
      <div className="auth-shell">
        <aside className="auth-note">
          <div>
            <span className="icon-tile mb-5 bg-white/10 text-coral"><Braces size={23} aria-hidden="true" /></span>
            <p className="eyebrow mb-4 text-coral">THE DEVELOPER LEARNING STUDIO</p>
            <p className="font-display text-3xl leading-tight tracking-tight sm:text-4xl">Good things come<br />to those who <em className="text-coral">build.</em></p>
          </div>
          <p className="max-w-[26ch] text-sm leading-6 text-[#f2d8d3]">Practical lessons, one small step at a time.</p>
        </aside>
        <div className="auth-card">
          <h1 id="auth-title" className="section-title">{title}</h1>
          <p className="mt-3 mb-6 text-sm leading-6 text-muted">{description}</p>
          {children}
        </div>
      </div>
    </main>
  );
}
