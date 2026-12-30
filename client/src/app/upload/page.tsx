"use client";
import React, { useState, ChangeEvent, useEffect, useRef } from "react";
import axios from "axios";
import Link from "next/link";
import { ArrowLeft, CloudUpload, Film } from "lucide-react";
import { useSession } from 'next-auth/react';
import { toast } from "sonner";
import { useRouter } from 'next/navigation';
import { createVideoUploader, MAX_VIDEO_SIZE, retryable } from './upload-video';

const UploadForm: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [author, setAuthor] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [completing, setCompleting] = useState(false);
  const activeUpload = useRef<AbortController | null>(null);
  const pendingCompletion = useRef<{ file: File; owner: string; uploadId: string } | null>(null);
  const session = useSession();
  const router = useRouter();
  useEffect(() => {
    if (session.status === "unauthenticated") {
      router.push("/signup");
    }
  }
  , [session.status, router]);


  const handleFileChange = (e: ChangeEvent<HTMLInputElement>): void => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUpload = async (): Promise<void> => {
    if (activeUpload.current) return;
    const owner = session.data?.user.user_id;
    if (!owner) {
      toast.error('Sign in to upload a video.');
      return;
    }
    if (!title.trim() || !author.trim()) {
      toast.error('Enter a lesson title and author name.');
      return;
    }
    if (!selectedFile?.size || selectedFile.size > MAX_VIDEO_SIZE) {
      toast.error('Choose a non-empty video of at most 5 GiB.');
      return;
    }

    const controller = new AbortController();
    activeUpload.current = controller;
    setUploading(true);
    const toastUploading = toast.loading('Uploading lesson…', { position: 'top-right' });
    const uploader = createVideoUploader();
    let uploadId: string | undefined;
    let completionStarted = false;
    try {
      const pending = pendingCompletion.current;
      if (pending?.file === selectedFile && pending.owner === owner) {
        uploadId = pending.uploadId;
      } else {
        pendingCompletion.current = null;
        uploadId = await uploader.initialize(selectedFile, controller.signal);
        await uploader.uploadChunks(selectedFile, uploadId, controller.signal);
      }
      controller.signal.throwIfAborted();
      pendingCompletion.current = { file: selectedFile, owner, uploadId };
      completionStarted = true;
      setCompleting(true);
      await uploader.complete(uploadId, { title, description, author });
      pendingCompletion.current = null;
      toast.success('Lesson uploaded', { position: 'top-right', duration: 5000 });
    } catch (error) {
      if (uploadId && !completionStarted && pendingCompletion.current?.uploadId !== uploadId) {
        void uploader.abort(uploadId).catch(() => { /* The bucket lifecycle rule is the fallback. */ });
      }
      if (controller.signal.aborted && !completionStarted) {
        toast.info('Upload cancelled.');
      } else if (completionStarted && retryable(error)) {
        toast.error('Publishing could not be confirmed. Select Upload lesson to retry without sending the video again.');
      } else {
        if (completionStarted) pendingCompletion.current = null;
        const message: unknown = axios.isAxiosError(error) ? error.response?.data?.message : undefined;
        toast.error(typeof message === 'string' ? message : 'The lesson couldn’t be uploaded. Please try again.');
      }
    } finally {
      activeUpload.current = null;
      toast.dismiss(toastUploading);
      setCompleting(false);
      setUploading(false);
    }
  };

  return (
    <main className="site-shell py-8 sm:py-12" aria-labelledby="upload-title">
      <div className="mx-auto max-w-4xl">
        <Link href="/dashboard" className="text-link mb-6"><ArrowLeft size={16} aria-hidden="true" /> All courses</Link>
        <p className="eyebrow mb-3 text-brand">CREATOR STUDIO</p>
        <h1 id="upload-title" className="section-title">Publish a lesson.</h1>
        <p className="mt-3 mb-7 max-w-md text-sm leading-6 text-muted sm:text-base">Add a video and the details learners will see in the library.</p>
        <div className="grid items-start gap-5 md:grid-cols-[1.6fr_1fr]">
          <form encType="multipart/form-data" className="surface grid gap-5 p-5 sm:p-7" onSubmit={event => { event.preventDefault(); void handleUpload(); }} aria-busy={uploading}>
            <label className="field" htmlFor="title">
              Lesson title
              <input className="input" id="title" name="title" maxLength={200} placeholder="e.g. Building your first API" value={title} onChange={event => setTitle(event.target.value)} required />
            </label>
            <label className="field" htmlFor="author">
              Author name
              <input className="input" id="author" name="author" maxLength={200} placeholder="Name shown on the lesson" value={author} onChange={event => setAuthor(event.target.value)} required />
            </label>
            <label className="field" htmlFor="description">
              <span>Description <span className="font-normal text-muted">(optional)</span></span>
              <textarea className="input min-h-24 resize-y" id="description" name="description" maxLength={5000} placeholder="What will learners be able to do after watching?" value={description} onChange={event => setDescription(event.target.value)} />
            </label>
            <div className="grid gap-3 rounded-xl border border-dashed border-brand/35 bg-blush/40 p-4">
              <label className="flex items-center gap-3 text-sm font-bold" htmlFor="file"><span className="icon-tile"><Film size={20} aria-hidden="true" /></span> Lesson video</label>
              <input className="input text-sm file:mr-3 file:rounded-md file:bg-blush file:px-2.5 file:py-1 file:font-semibold file:text-brand" id="file" name="file" type="file" accept=".mp4,.m4v,.mov,.webm,.ogv,.mkv,.avi,.mpeg,.mpg,.3gp" onChange={handleFileChange} required />
            </div>
            <button type="submit" className="button button-brand" disabled={uploading}><CloudUpload size={18} aria-hidden="true" /> {completing ? 'Publishing…' : uploading ? 'Uploading…' : 'Upload lesson'}</button>
            {uploading && !completing && <button type="button" className="text-link" onClick={() => activeUpload.current?.abort()}>Cancel upload</button>}
          </form>
          <aside className="rounded-2xl bg-blush p-5 sm:p-6">
            <p className="eyebrow mb-3 text-brand">BEFORE YOU PUBLISH</p>
            <h2 className="mb-2 text-lg font-bold">Tell learners what they’ll build.</h2>
            <p className="text-sm leading-6 text-muted">A specific title and a short description make it easier for people to find the right lesson.</p>
          </aside>
        </div>
      </div>
    </main>
  );
};

export default UploadForm;
