import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from 'sonner';
import { Providers } from "@/components/Provider";
import Nav from "@/components/nav";

export const metadata: Metadata = {
  title: "EduMastery",
  description: "Your Path to Knowledge",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Nav />
          {children}
        </Providers>
        <Toaster richColors />
      </body>
    </html>
  );
}