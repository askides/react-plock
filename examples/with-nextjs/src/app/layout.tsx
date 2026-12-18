import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Plock with Next.js",
  description: "The 1kB masonry grid for React, with a virtual grid for long lists",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
