import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";

export const metadata: Metadata = {
  title: {
    default: "PROOFAI — Digital Authenticity & Verified Intelligence",
    template: "%s — PROOFAI",
  },
  description:
    "Digital authenticity. Verified intelligence. Forensic analysis, cryptographic C2PA provenance, and evidence-based verification for images, video, audio, documents, and text.",
  metadataBase: new URL("https://proofai-web.onrender.com"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#09090B] font-sans text-[#FAFAFA] antialiased selection:bg-[#FAFAFA] selection:text-[#09090B]">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
