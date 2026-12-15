"use client";

import { useActionState } from "react";
// ?이것을 왜 만 드는지 ?

type PostFormProps = {
  action: (prev: string, formData: FormData) => Promise<string>;
};

// ?useActionState가 뭔지 ?
// ?아래 함수 로직과 플로우가 어떻게 되는지 ?
export default function PostForm({ action }: PostFormProps) {
  // state: 서버 응답 메세지, formaction : 폼 제출 함수
  const [state, formAction, pending] = useActionState(action, "");

  return (
    <form action={formAction} className="post-form">
      <label>
        제목 <input name="title" required></input>
      </label>
      <label>
        내용 <textarea name="content" required></textarea>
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
