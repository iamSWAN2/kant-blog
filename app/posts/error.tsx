"use client";
import Link from "next/link";

export default function ErrorPage() {
  return (
    // 프레그먼트(Fragement) 태그: DOM에 포함되지 않는다.
    // <Fragment> 일반적인 형태
    <>
      <h1>오류가 발생했습니다.</h1>
      <Link href="/">홈으로 돌아가기</Link>
    </>
    // </Fragment>
  );
}
