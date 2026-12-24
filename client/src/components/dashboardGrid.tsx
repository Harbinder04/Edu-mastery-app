"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { ArrowUpRight, BookOpen, CircleAlert, Play } from "lucide-react";

interface Course {
  course_id: string;
  course_title: string;
  course_author: string;
  course_description: string;
}

type Library = { status: "loading" } | { status: "error" } | { status: "ready"; courses: Course[] };

const cardStyles = ["course-art-rose", "course-art-plum", "course-art-clay"];

export default function DashboardGrid() {
  const [library, setLibrary] = useState<Library>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    async function loadCourses() {
      try {
        const { data } = await axios.get<Course[]>("http://localhost:8082/watch/home", { signal: controller.signal });
        if (!Array.isArray(data)) throw new Error("Unexpected course response");
        if (!controller.signal.aborted) setLibrary({ status: "ready", courses: data });
      } catch {
        if (!controller.signal.aborted) setLibrary({ status: "error" });
      }
    }
    void loadCourses();
    return () => controller.abort();
  }, []);

  return (
    <main className="site-shell py-8 sm:py-12" aria-labelledby="library-title">
      <div className="relative mb-7 overflow-hidden rounded-3xl border border-line bg-blush px-6 py-8 sm:px-10 sm:py-11">
        <BookOpen className="pointer-events-none absolute -right-4 -bottom-9 size-42 rotate-[-12deg] text-brand/10 sm:right-8 sm:size-50" strokeWidth={1} aria-hidden="true" />
        <div className="relative">
          <p className="eyebrow mb-3 text-brand">THE LEARNING LIBRARY</p>
          <h1 id="library-title" className="section-title">Find your next lesson.</h1>
          <p className="mt-3 max-w-md text-sm leading-6 text-muted sm:text-base">Explore the course library and pick something to practice today.</p>
        </div>
      </div>
      {library.status === "loading" ? (
        <div role="status" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <span className="sr-only">Loading courses…</span>
          {[0, 1, 2].map(index => <div key={index} aria-hidden="true" className="surface overflow-hidden motion-safe:animate-pulse"><div className="aspect-video bg-blush" /><div className="m-5 h-4 w-2/3 rounded-full bg-blush" /><div className="m-5 h-3 w-1/2 rounded-full bg-blush" /></div>)}
        </div>
      ) : library.status === "error" ? (
        <div className="surface grid justify-items-center gap-3 px-5 py-12 text-center" role="status">
          <span className="icon-tile"><CircleAlert size={22} aria-hidden="true" /></span>
          <h2 className="text-xl font-bold">The library is unavailable.</h2>
          <p className="text-sm text-muted">Courses couldn’t load. Try refreshing the page in a moment.</p>
        </div>
      ) : library.courses.length === 0 ? (
        <div className="surface grid justify-items-center gap-3 px-5 py-12 text-center">
          <span className="icon-tile"><BookOpen size={22} aria-hidden="true" /></span>
          <h2 className="text-xl font-bold">No courses yet.</h2>
          <p className="text-sm text-muted">New courses will appear here when they’re published.</p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {library.courses.map((course, index) => (
            <li key={course.course_id}>
              <Link href={{ pathname: "/watch", query: { key: course.course_id } }} className="surface group flex h-full min-w-0 flex-col overflow-hidden transition-colors hover:border-brand/50">
                <div className={`course-art ${cardStyles[index % cardStyles.length]}`} aria-hidden="true">
                  <span className="eyebrow absolute top-4 left-4 text-white/85">VIDEO LESSON</span>
                  <span className="course-play"><Play size={24} fill="currentColor" /></span>
                </div>
                <div className="flex flex-1 flex-col gap-2 p-5">
                  <h2 className="text-xl leading-snug font-bold [overflow-wrap:anywhere]">{course.course_title}</h2>
                  <p className="text-xs font-semibold text-brand">By {course.course_author}</p>
                  <p className="line-clamp-2 text-sm leading-6 text-muted">{course.course_description}</p>
                  <span className="text-link mt-auto pt-2">Watch lesson <ArrowUpRight size={15} aria-hidden="true" /></span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
