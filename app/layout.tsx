import "../styles/globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "Auralynx – AI Music Companion",
  description: "Emotionally intelligent Spotify playlist generator powered by AI."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background text-foreground antialiased">
        <div className="flex min-h-screen flex-col">
          <main className="flex-1 flex items-center justify-center px-4 py-8">
            <div className="w-full max-w-3xl mx-auto">{children}</div>
          </main>
        </div>
      </body>
    </html>
  );
}
