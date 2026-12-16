"use client";

import { useActionState } from "react";
import type { Post } from "@/lib/types";
// ?이것을 왜 만 드는지 ?

type PostFormProps = {
  action: (prev: string, formData: FormData) => Promise<string>;
  post?: Post; // ? Post 뒤에 ? 붙이는 이유가 뭐더라
};

// ?useActionState가 뭔지 ?
// ?아래 함수 로직과 플로우가 어떻게 되는지 ?
export default function PostForm({ action, post }: PostFormProps) {
  // state: 서버 응답 메세지, formaction : 폼 제출 함수
  const [state, formAction, pending] = useActionState(action, "");

  return (
    <form action={formAction} className="post-form">
      {/* 숨겨진 태그 */}
      {post && <input type="hidden" name="id" value={post.id} />}
      <label>
        제목 <input name="title" required defaultValue={post?.title}></input>
      </label>
      <label>
        내용{" "}
        <textarea
          name="content"
          required
          defaultValue={post?.content}
        ></textarea>
      </label>
      {/* 처리 중에 중복 제출을 방지하기 위해 버튼을 비활성화 */}
      <button type="submit" disabled={pending}>
        {" "}
        {/* ?pending 어디서 튀어나온거지? */}
        {pending ? "저장중 ..." : "저장"}
      </button>

      {/* 서버가 반환한 메시지 출력 */}
      <p>{state}</p>
    </form>
  );
}
