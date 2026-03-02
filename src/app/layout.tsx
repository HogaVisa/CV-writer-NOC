import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CV Revision (NOC 2021 + STAR)",
  description: "NOC-fit assessment and STAR rewrite assistant",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
