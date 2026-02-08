import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "X Bulk Platform - SaaS Management Suite",
  description: "Manage posts, users, streaming, and analytics for X/Twitter at scale",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased bg-gray-950 text-white font-sans">
        {children}
      </body>
    </html>
  );
}
