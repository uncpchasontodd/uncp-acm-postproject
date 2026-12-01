import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "UNCP ACM | Build Together",
  description:
    "A place for curious minds at UNC Pembroke. Explore computing, find your community, and build something together.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
