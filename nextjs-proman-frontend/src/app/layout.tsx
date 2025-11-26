import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Proman - プロジェクト管理システム",
  description: "プロジェクト管理システム",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>
        {children}
      </body>
    </html>
  );
}
