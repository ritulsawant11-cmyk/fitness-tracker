import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PulseLog — Offline Fitness & Calorie Tracker",
  description:
    "Minimalist, offline-first calorie, macro, workout, and weight trend tracker stored locally in your browser.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var raw = window.localStorage.getItem('fitness_tracker_state_v1');
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && parsed.theme === 'dark') {
        document.documentElement.classList.add('dark');
        return;
      }
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
