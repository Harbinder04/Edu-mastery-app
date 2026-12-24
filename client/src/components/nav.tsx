"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { ArrowUpRight, Braces, Upload } from "lucide-react";

export default function Nav() {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <header className="site-header">
      <div className="site-shell nav-inner">
        <Link href="/" className="brand" aria-label="EduMastery home">
          <span className="brand-mark"><Braces size={20} aria-hidden="true" /></span>
          <span className="brand-wordmark">Edu<span>Mastery</span></span>
        </Link>
        <nav className="nav-links" aria-label="Main navigation">
          <Link href="/dashboard" aria-current={pathname === "/dashboard" ? "page" : undefined}>Courses</Link>
          <Link href="/#about">How it works</Link>
        </nav>
        <div className="nav-actions">
          {session ? (
            <>
              <button type="button" className="nav-link-action" onClick={() => signOut({ callbackUrl: "/" })}>Sign out</button>
              <Link href="/upload" className="button button-brand button-compact"><Upload size={15} aria-hidden="true" /> Upload</Link>
            </>
          ) : (
            <>
              <Link href="/signin" className="nav-link-action">Sign in</Link>
              <Link href="/signup" className="button button-brand button-compact">Get started <ArrowUpRight size={15} aria-hidden="true" /></Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
