import type { Metadata } from "next";
import TopNav from "@/components/layout/TopNav";
import Sidebar from "@/components/layout/Sidebar";
import CaptureButton from "@/components/ideas/CaptureButton";
import "./globals.css";

export const metadata: Metadata = {
  title: "Task Tree",
  description: "Personal project management with AI-powered organization",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50">
        <TopNav />
        <div className="flex h-[calc(100vh-3.5rem)]">
          <Sidebar />
          <main className="flex-1 overflow-y-auto p-6">{children}</main>
        </div>
        <CaptureButton />
      </body>
    </html>
  );
}
