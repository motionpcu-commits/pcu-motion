import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "모션 MOTION — 배재대학교 중앙동아리",
  description: "게임·애니메이션·버츄얼유튜버·일본문화를 함께 즐기는 배재대학교 중앙동아리 모션",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=Noto+Sans+KR:wght@400;500;700&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
