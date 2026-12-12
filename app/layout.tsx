import type { Metadata } from "next";
import { Cormorant_Garamond, Geist, Geist_Mono } from "next/font/google";

import { AudioProvider } from "@/components/audio-provider";
import { AudioMiniPlayer } from "@/components/audio-mini-player";
import { Chatbot } from "@/components/chatbot";
import { MotionSystem } from "@/components/motion-system";
import { SiteHeader } from "@/components/site-header";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const editorial = Cormorant_Garamond({
  variable: "--font-editorial",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Abubakr Musa Idris",
  description:
    "Learn Qur’an recitation with proper Tajweed and listen to selected recitations.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${editorial.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col">
        <AudioProvider>
          <SiteHeader />
          <MotionSystem>
            {children}
          </MotionSystem>
          <AudioMiniPlayer />
          <Chatbot />
        </AudioProvider>
      </body>
    </html>
  );
}
