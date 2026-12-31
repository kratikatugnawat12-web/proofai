import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import { CyberCursor } from "@/components/cyber/CyberCursor";

export const metadata: Metadata = {
  title: {
    default: "PROOFAI — Truth in a World of Artificial Reality",
    template: "%s // PROOFAI",
  },
  description:
    "Investigate digital content. Detect manipulation. Verify authenticity.",
  metadataBase: new URL("https://proofai-web.onrender.com"),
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
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Anton&family=Archivo+Black&family=Caveat:wght@500;600&family=JetBrains+Mono:wght@400;500;700&family=Space+Grotesk:wght@400;500;600;700&family=Syne:wght@500;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#050508] font-sans text-[#F4F4F8] antialiased selection:bg-[#FF1F8F] selection:text-[#050508]">
        <AuthProvider>
          <CyberCursor />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
