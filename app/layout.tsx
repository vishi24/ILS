import type { Metadata } from "next";

import "@/app/globals.css";

export const metadata: Metadata = {
  title: "DevFlow",
  description: "Professional-grade zero-cost issue tracking with Next.js and Supabase."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
