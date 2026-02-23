import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Sidebar } from "@/components/layout/sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SettingsProvider } from "@/context/settings-context";

export const metadata: Metadata = {
  title: "Combustion - Focus Timer",
  description: "Pomodoro-based focus timer for deep work",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Combustion",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#8CAF78",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      </head>
      <body className="antialiased">
        <SettingsProvider>
          <Sidebar />
          <main className="md:ml-72 min-h-screen p-4 md:p-6 pb-24 md:pb-6">
            {children}
          </main>
          <MobileNav />
        </SettingsProvider>
      </body>
    </html>
  );
}
