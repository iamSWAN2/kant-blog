// 클라이언트 컴포넌트 명시
"use client";

import { useActionState } from "react";
import { deletePost } from "@/app/posts/action";

// 상세 페이지에서 삭제할 게시글 id를 props 전달
export default function DeletePostForm({ id }: { id: number }) {
  const [state, formAction, pending] = useActionState(deletePost, "");

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!confirm("삭제하시겠습니까?")) {
          event?.preventDefault();
        }
      }}
    >
      {/* 삭제 대상 글번호 서버로 전달 */}
      <input type="hidden" name="id" value={id} />
      <button type="submit" disabled={pending}>
        {pending ? "삭제 중 ..." : "삭제"}
      </button>
      <p>{state}</p>
    </form>
  );
}
