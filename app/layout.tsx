import type { Metadata } from "next";
import { Noto_Sans_SC, Noto_Serif_SC, DM_Serif_Display } from "next/font/google";
import "./globals.css";

// 主字体：仅加载需要的字重（300/400/500）
const sans = Noto_Sans_SC({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-sans",
  display: "swap"
});

// 衬线字体：用于标题，仅 light
const serif = Noto_Serif_SC({
  subsets: ["latin"],
  weight: ["300", "500"],
  variable: "--font-serif",
  display: "swap"
});

// 展示字体：用于数字与微标签
const display = DM_Serif_Display({
  subsets: ["latin"],
  weight: ["400"],
  style: ["italic", "normal"],
  variable: "--font-display",
  display: "swap"
});

export const metadata: Metadata = {
  title: "MedGuard · 用药小管家",
  description: "一个温柔的慢病用药管理原型 · Design System v2.0"
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body
        suppressHydrationWarning
        className={`${sans.variable} ${serif.variable} ${display.variable} font-sans`}
      >
        {children}
      </body>
    </html>
  );
}
