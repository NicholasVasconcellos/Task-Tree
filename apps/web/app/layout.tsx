import type { Metadata } from "next";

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
      <body>{children}</body>
    </html>
  );
}
