import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Newsreader, Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import { ThemeScript } from "@/components/system/ThemeScript";
import { PrefsProvider } from "@/components/system/PrefsProvider";
import { CosmosBackground } from "@/components/system/CosmosBackground";
import { TopBar } from "@/components/shell/TopBar";
import { KeyboardNav } from "@/components/shell/KeyboardNav";
import Fab from "@/components/shell/Fab";
import { FabProvider } from "@/components/shell/FabContext";
import "./globals.css";

// Variable fonts — no `weight`; each binds a CSS var consumed by the token layer.
const serif = Newsreader({
  subsets: ["latin"],
  display: "swap",
  style: ["normal", "italic"],
  variable: "--serif",
});

const display = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--display",
});

const sans = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--sans",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--mono",
});

export const metadata: Metadata = {
  title: "Task Tree",
  description: "Personal project management with AI-powered organization",
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${serif.variable} ${display.variable} ${sans.variable} ${mono.variable}`}
    >
      <head>
        {/* Blocking script — sets theme/reading vars before first paint. */}
        <ThemeScript />
      </head>
      <body>
        <PrefsProvider>
          <CosmosBackground />
          <TopBar />
          <FabProvider>
            <main className="pm-main">{children}</main>
            <Fab />
          </FabProvider>
          <KeyboardNav />
        </PrefsProvider>
      </body>
    </html>
  );
}
