import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "How Git Works - Interactive Visual Guide",
  description: "Learn how Git works from the inside out through hands-on demos and visualizations. Understand snapshots, branches, merging, and more.",
  keywords: ["git", "github", "version control", "tutorial", "interactive", "visualization"],
  authors: [{ name: "How Git Works" }],
  openGraph: {
    title: "How Git Works - Interactive Visual Guide",
    description: "Learn how Git works from the inside out through hands-on demos and visualizations.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "How Git Works - Interactive Visual Guide",
    description: "Learn how Git works from the inside out through hands-on demos and visualizations.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#0a0a0a] text-[#e5e5e5]`}
      >
        {children}
      </body>
    </html>
  );
}
