"use client";

import { Suspense, useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Player from "next-video/player";
import { ArrowLeft, Film } from "lucide-react";

interface Lesson {
  signedUrl: string;
  courseData: {
    course_title: string;
    course_description: string;
    course_author: string;
    created_at: string;
  };
}

type LessonResult = { key: string; lesson: Lesson | null };

function LessonStatus({ title, description, loading = false }: { title: string; description: string; loading?: boolean }) {
  return (
    <main className="site-shell py-9 sm:py-12">
      <Link href="/dashboard" className="text-link mb-5"><ArrowLeft size={16} aria-hidden="true" /> All courses</Link>
      <div className="surface grid justify-items-center gap-3 px-5 py-14 text-center" role="status">
        <span className={`icon-tile ${loading ? "motion-safe:animate-pulse" : ""}`}><Film size={23} aria-hidden="true" /></span>
        <h1 className="text-xl font-bold">{title}</h1>
        <p className="text-sm text-muted">{description}</p>
      </div>
    </main>
  );
}

function LoadingVideo() {
  return <LessonStatus title="Loading lesson…" description="Getting the video ready." loading />;
}

function WatchVideo() {
  const key = useSearchParams().get("key");
  const [result, setResult] = useState<LessonResult | null>(null);

  useEffect(() => {
    if (!key) return;
    const controller = new AbortController();
    const courseKey = key;
    async function loadVideo() {
      try {
        const { data } = await axios.get<Lesson>("http://localhost:8082/watch", { params: { key: courseKey }, signal: controller.signal });
        if (!data?.signedUrl || !data.courseData) throw new Error("Unexpected video response");
        if (!controller.signal.aborted) setResult({ key: courseKey, lesson: data });
      } catch {
        if (!controller.signal.aborted) setResult({ key: courseKey, lesson: null });
      }
    }
    void loadVideo();
    return () => controller.abort();
  }, [key]);

  if (!key) return <LessonStatus title="Pick a lesson to watch." description="Open a course from the library to start watching." />;
  if (!result || result.key !== key) return <LoadingVideo />;
  if (!result.lesson) return <LessonStatus title="This video is unavailable." description="Try refreshing the page or choose another lesson from the library." />;

  const { signedUrl, courseData } = result.lesson;
  const date = new Date(courseData.created_at);

  return (
    <main className="site-shell py-9 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <Link href="/dashboard" className="text-link mb-6"><ArrowLeft size={16} aria-hidden="true" /> All courses</Link>
        <p className="eyebrow mb-3 text-brand">VIDEO LESSON</p>
        <h1 className="section-title mb-3 [overflow-wrap:anywhere]">{courseData.course_title}</h1>
        <p className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted">
          <span className="font-semibold">By {courseData.course_author}</span>
          {!Number.isNaN(date.getTime()) && <time className="border-l border-line pl-2" dateTime={courseData.created_at}>{date.toLocaleDateString(undefined, { dateStyle: "medium" })}</time>}
        </p>
        <div className="aspect-video overflow-hidden rounded-2xl bg-ink"><Player key={signedUrl} src={signedUrl} style={{ width: "100%", aspectRatio: "16 / 9" }} /></div>
        {courseData.course_description && <section className="surface mt-5 p-5 sm:p-7"><h2 className="mb-2 text-lg font-bold">About this lesson</h2><p className="leading-7 whitespace-pre-wrap text-muted [overflow-wrap:anywhere]">{courseData.course_description}</p></section>}
      </div>
    </main>
  );
}

export default function Page() {
  return <Suspense fallback={<LoadingVideo />}><WatchVideo /></Suspense>;
}
