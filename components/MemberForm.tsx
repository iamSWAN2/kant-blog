"use client";

import { useActionState } from "react";
import { createMember } from "@/app/members/actions";

export default function MemberForm() {
  const [state, formAction, pending] = useActionState(createMember, "");
  return (
    <form action={formAction} className="post-form">
      <p>{state}</p>
      <label htmlFor="">
        email<input name="email" required></input>
      </label>
      <label htmlFor="">
        name<input name="name" required></input>
      </label>
      <label htmlFor="">
        password<input name="password" type="password" required></input>
      </label>
      <label htmlFor="">
        passwordConfirm
        <input name="passwordConfirm" type="password" required></input>
      </label>
      <button type="submit" disabled={pending}>
        {pending ? "저장 중..." : "저장"}
      </button>
    </form>
  );
}
