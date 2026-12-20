import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import { CustomCursor } from "@/components/y2k/CustomCursor";
import { PageTransitionFX } from "@/components/y2k/PageTransitionFX";

export const metadata: Metadata = {
  title: {
    default: "PROOFAI — Digital Content Authenticity & Forensic Intelligence",
    template: "%s // PROOFAI",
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
          href="https://fonts.googleapis.com/css2?family=Anton&family=Archivo+Black&family=JetBrains+Mono:ital,wght@0,400;0,500;0,700;1,400&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#080808] text-[#F1EEE8] antialiased selection:bg-[#FF168C] selection:text-[#080808]">
        <AuthProvider>
          <CustomCursor />
          <PageTransitionFX />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
