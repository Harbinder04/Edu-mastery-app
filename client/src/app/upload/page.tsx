"use client";
import React, { useState, ChangeEvent, useEffect} from "react";
import axios from "axios";
import Link from "next/link";
import { ArrowLeft, CloudUpload, Film } from "lucide-react";
import { useSession } from 'next-auth/react';
import { toast } from "sonner";
import { useRouter } from 'next/navigation';


interface FileUploadResponse {
  uploadId: string;
}

const UploadForm: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [author, setAuthor] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const session = useSession(); // This is the user object from the session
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
    if (uploading) return;
    if (!title || !author) {
      toast.error("Enter a lesson title and author name.");
      return;
    }

    if (!selectedFile) {
      // Add toast notification
      toast.message("Please select a file to upload.", {position: "top-right", duration: 5000} );
      return;
    }

    setUploading(true);
    const toastUploading = toast.loading("Uploading lesson…", { position: "top-right" });
    try {
      ////////////////////////////////////////////////////
      const formData = new FormData();
      formData.append("filename", selectedFile.name);
      const initializeRes = await axios.post<FileUploadResponse>(
        "http://localhost:8080/api/upload/initialize",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      const { uploadId }: { uploadId: string } = initializeRes.data;
      console.log("Upload id is ", uploadId);

      ////////////////////////////////////////////////////

      const chunkSize = 5 * 1024 * 1024; // 5 MB chunks
      const totalChunks = Math.ceil(selectedFile.size / chunkSize);

      let start = 0;
      const uploadPromises: Promise<any>[] = [];

      for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
        const chunk = selectedFile.slice(start, start + chunkSize);
        start += chunkSize;
        const chunkFormData = new FormData();
        chunkFormData.append("filename", selectedFile.name);
        chunkFormData.append("chunk", chunk);
        chunkFormData.append("totalChunks", totalChunks.toString());
        chunkFormData.append("chunkIndex", chunkIndex.toString());
        chunkFormData.append("uploadId", uploadId);

        const uploadPromise = axios.post(
          "http://localhost:8080/api/upload",
          chunkFormData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );
        uploadPromises.push(uploadPromise);
      }

      await Promise.all(uploadPromises);

      ////////////////////////////////////////////////////

      const userId = session.data?.user.user_id;

      if (!userId) {
        throw new Error("User ID is not available in the session.");
      }
      const completeRes = await axios.post(
        "http://localhost:8080/api/upload/complete",
        {
          filename: selectedFile.name,
          totalChunks: totalChunks,
          uploadId: uploadId,
          title: title,
          description: description,
          author: author,
          user_id: userId,
        }
      );
      if (completeRes.status === 200) {
        toast.success("Lesson uploaded", { position: "top-right", duration: 5000 });
      }
    } catch (error) {
      console.error("Error uploading file:", error);
      toast.error("The lesson couldn’t be uploaded. Please try again.");
    } finally {
      toast.dismiss(toastUploading);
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
              <input className="input" id="title" name="title" placeholder="e.g. Building your first API" value={title} onChange={event => setTitle(event.target.value)} required />
            </label>
            <label className="field" htmlFor="author">
              Author name
              <input className="input" id="author" name="author" placeholder="Name shown on the lesson" value={author} onChange={event => setAuthor(event.target.value)} required />
            </label>
            <label className="field" htmlFor="description">
              <span>Description <span className="font-normal text-muted">(optional)</span></span>
              <textarea className="input min-h-24 resize-y" id="description" name="description" placeholder="What will learners be able to do after watching?" value={description} onChange={event => setDescription(event.target.value)} />
            </label>
            <div className="grid gap-3 rounded-xl border border-dashed border-brand/35 bg-blush/40 p-4">
              <label className="flex items-center gap-3 text-sm font-bold" htmlFor="file"><span className="icon-tile"><Film size={20} aria-hidden="true" /></span> Lesson video</label>
              <input className="input text-sm file:mr-3 file:rounded-md file:bg-blush file:px-2.5 file:py-1 file:font-semibold file:text-brand" id="file" name="file" type="file" onChange={handleFileChange} required />
            </div>
            <button type="submit" className="button button-brand" disabled={uploading}><CloudUpload size={18} aria-hidden="true" /> {uploading ? "Uploading…" : "Upload lesson"}</button>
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
