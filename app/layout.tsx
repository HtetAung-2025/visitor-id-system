import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Visitor ID System",
  description: "Create unique visitor IDs through a personality quiz",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
