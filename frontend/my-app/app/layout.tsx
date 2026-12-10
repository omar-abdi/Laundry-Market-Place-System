import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Laundry-Market-Place-System",
  description: "",
};

import Navbar from "./components/Navbar/page";
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"

    >
      <body >
        <Suspense fallback={null}>
          <Navbar />
        </Suspense>
        {children}
        </body>
    </html>
  );
}
