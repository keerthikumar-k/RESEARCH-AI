import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "ResearchConnect AI",
  description: "AI-Powered Department Research Discovery Platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="font-sans bg-gray-950 text-white antialiased">
        {children}
        <Toaster position="top-right" toastOptions={{ style: { background: "#1a2e1a", color: "#fff", border: "1px solid #166534" } }} />
      </body>
    </html>
  );
}
