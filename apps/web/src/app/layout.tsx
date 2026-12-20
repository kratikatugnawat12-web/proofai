import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";

export const metadata: Metadata = {
  title: {
    default: "PROOFAI — Digital Content Authenticity & Forensic Intelligence",
    template: "%s | PROOFAI",
  },
  description:
    "Trust What You Can Verify. Investigate digital content, detect potential manipulation, verify C2PA provenance, and evaluate structured forensic evidence.",
  metadataBase: new URL("https://proofai.local"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#07090D] text-[#EEF1F7] antialiased selection:bg-[#7C6BFF]/30 selection:text-white">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
