// DhiraConnect Root Layout Config
// File: dhiraconnect-web/app/layout.tsx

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
  title: "DhiraConnect — Connect Without Limits",
  description: "A secure, cloud-native realtime messaging platform inspired by Telegram. Form groups, build public channels, share media resources, and consult Dheera AI.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${outfit.variable} ${inter.variable} h-full dark`}>
      <body className="h-full overflow-hidden bg-[#0e1621] text-[#f5f5f7] antialiased">
        {children}
      </body>
    </html>
  );
}
