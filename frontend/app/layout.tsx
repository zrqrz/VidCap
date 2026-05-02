import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Vidcap - Smart Video Download & AI Analysis Tool",
  description:
    "Download from 1800+ platforms with AI-powered summaries, mind maps, and video Q&A. Boost your learning efficiency by 10x.",
  metadataBase: new URL("http://localhost:3000"),
  openGraph: {
    title: "Vidcap - Smart Video Download & AI Analysis Tool",
    description:
      "Download from 1800+ platforms with AI-powered summaries, mind maps, and video Q&A. Boost your learning efficiency by 10x.",
    type: "website",
  },
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="bg-background">
      <body
        className={`${spaceGrotesk.variable} ${inter.variable} min-h-screen bg-background font-sans antialiased text-foreground`}
      >
        {children}
      </body>
    </html>
  );
}
