import type { Metadata } from "next";
import { Prompt } from "next/font/google";
import Script from "next/script";
import ThemeToggle from "@/components/ThemeToggle";
import "./globals.css";

const promptFont = Prompt({
  weight: ['300', '400', '500', '600', '700', '800'],
  subsets: ['thai', 'latin'],
  variable: '--font-prompt',
  display: 'swap',
});

export const metadata: Metadata = {
  title: "TCAS AI Admission - ระบบสัมภาษณ์เข้าเรียนออนไลน์ด้วย AI",
  description: "กระดานเปิดรับสมัครเรียนออนไลน์ด้วย AI ชมรายละเอียดและคลิปแนะนำหลักสูตร เข้าสัมภาษณ์ AI ได้ทันที ไม่ต้องล็อกอิน",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="th"
      className={`${promptFont.variable} font-sans h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-950 text-slate-100">
        {children}
        <ThemeToggle />
        <Script
          src="https://code.responsivevoice.org/responsivevoice.js?key=FREE_KEY"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
