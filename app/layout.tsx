import type { Metadata } from "next";
import "@/app/globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: process.env.BLOG_NAME || "KANT Blog",
  description: "Next.Js 블로그 실습",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      {/* 모든 메뉴에서 공통적으로 표현하는 UI */}
      <body>
        <nav>
          <Link href="/">홈</Link>
          {"|"}
          <Link href="/posts">글 목록</Link>
          {"|"}
          <Link href="/members">회원 목록</Link>
          {"|"}
          <Link href="/about">소개</Link>
          {"|"}
          <Link href="/posts/new">글 작성</Link>
          {"|"}
        </nav>
        {children}
      </body>
    </html>
  );
}
