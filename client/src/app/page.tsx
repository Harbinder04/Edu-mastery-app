import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, BookOpen, Braces, Layers3 } from "lucide-react";

const topics = [
  { label: "JavaScript", icon: "/icons8-javascript-480.png" },
  { label: "TypeScript", icon: "/icons8-typescript-480.png" },
  { label: "Node.js", icon: "/icons8-nodejs-480.png" },
  { label: "PostgreSQL", icon: "/icons8-postgresql-480.png" },
  { label: "Ruby", icon: "/icons8-ruby-programming-language-480.png" },
  { label: "Rust", icon: "/icons8-rust-programming-language-480.png" },
];

const features = [
  { icon: BookOpen, label: "01", title: "Pick a topic", description: "Start with the skill you want to learn next, whether that’s writing your first script or getting comfortable with a database." },
  { icon: Braces, label: "02", title: "Work through a lesson", description: "Follow video lessons at your own pace. Pause, replay, and try the ideas in your own editor." },
  { icon: Layers3, label: "03", title: "Put it into practice", description: "Bring what you’ve learned into a small project. Each thing you build gives you a place to start the next time." },
];

export default function Home() {
  return (
    <>
      <main id="home">
        <div className="site-shell pt-5 sm:pt-7">
          <section className="hero-panel" aria-labelledby="hero-title">
            <div className="hero-copy">
              <p className="eyebrow hero-eyebrow"><span /> THE DEVELOPER LEARNING STUDIO</p>
              <h1 id="hero-title" className="hero-title">Learn to build.<br /><em>Build to learn.</em></h1>
              <p className="hero-description">Practical video lessons for curious developers. Find your next skill, follow along, and make something of your own.</p>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link href="/dashboard" className="button button-coral">Explore courses <ArrowRight size={17} aria-hidden="true" /></Link>
                <a href="#about" className="hero-link">How it works <ArrowDown size={14} aria-hidden="true" /></a>
              </div>
            </div>
            <div className="hero-visual" aria-hidden="true">
              <Image src="/workshop.svg" alt="" width={540} height={440} loading="eager" />
            </div>
          </section>
        </div>

        <section className="site-shell py-10 sm:py-13" aria-labelledby="topics-title">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <h2 id="topics-title" className="eyebrow text-muted">THE TOOLKIT</h2>
            <p className="text-sm text-muted">From your first line of code to your next project.</p>
          </div>
          <ul className="topic-list">
            {topics.map(({ label, icon }) => (
              <li key={label}>
                <Image src={icon} alt="" width={27} height={27} />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="about" className="workflow-section" aria-labelledby="workflow-title">
          <div className="site-shell py-14 sm:py-20">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
              <div>
                <p className="eyebrow mb-3 text-brand">HOW IT WORKS</p>
                <h2 id="workflow-title" className="section-title">Make it stick by making it.</h2>
              </div>
              <Link href="/dashboard" className="text-link">Visit the library <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {features.map(({ icon: Icon, label, title, description }) => (
                <article key={label} className="feature-card">
                  <div className="mb-6 flex items-center justify-between">
                    <span className="icon-tile"><Icon size={22} aria-hidden="true" /></span>
                    <span className="eyebrow text-muted">{label} / 03</span>
                  </div>
                  <h3 className="mb-2 text-xl font-bold tracking-tight">{title}</h3>
                  <p className="text-sm leading-6 text-muted">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <footer className="site-shell flex flex-wrap items-center justify-between gap-4 py-7">
        <Link href="/" className="brand-wordmark">Edu<span>Mastery</span></Link>
        <p className="text-sm text-muted">A little progress is still progress.</p>
        <div className="flex flex-wrap gap-5 text-sm font-semibold">
          <Link href="/dashboard" className="hover:text-brand">Courses</Link>
          <a href="mailto:support@edumastery.com" className="hover:text-brand">Contact</a>
        </div>
      </footer>
    </>
  );
}
