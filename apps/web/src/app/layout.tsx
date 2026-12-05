import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DevTrace — 개발 과정이 이야기가 되는 곳",
  description: "기록은 객관적으로, 공개는 선택적으로, 판단은 소비자가.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ko"><body>{children}</body></html>;
}
