// DHEERA Layout Specification
// File: dheera/app/layout.js

import { Outfit, Inter } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata = {
  title: "DHEERA — India's Digital Campus",
  description: "DHEERA is India's largest student community and learning network. Connect with peers, upload study resources, build projects in the open, and get guided by the DHEERA AI Tutor.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${inter.variable} h-full dark`}
    >
      <body className="min-h-full flex flex-col bg-[#0b0f19] text-[#f8fafc] font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
