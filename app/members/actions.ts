"use server";

import { pool } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { DatabaseError } from "pg";

function isDuplicateEmail(error: unknown): boolean {
  return error instanceof DatabaseError && error.code === "23505";
}

/*  */
export async function createMember(
  _prev: string,
  formData: FormData,
): Promise<string> {
  // 폼에서 받아올 email, name, password, passwordConfirm
  const email = String(formData.get("email") || "").trim();
  const name = String(formData.get("name") || "").trim();
  const password = String(formData.get("password") || "").trim();
  const passwordConfirm = String(formData.get("passwordConfirm") || "").trim();

  if (!email || !name || !password || !passwordConfirm) {
    return "모두 입력하세요.";
  }
  if (password !== passwordConfirm) {
    return "비밀번호가 일치하지 않습니다.";
  }
  try {
    await pool.query(
      "INSERT INTO public.members (email, name, password) VALUES($1, $2, $3)",
      [email, name, password],
    );
  } catch (error) {
    if (isDuplicateEmail(error)) return "이미 가입된 이메일입니다.";
    console.error(error);
    return "회원가입에 실패했습니다.";
  }
  revalidatePath("/members");
  redirect("/members");
}

export async function updateMember(
  _prev: string,
  formData: FormData,
): Promise<string> {}
export async function deleteMember(
  _prev: string,
  formData: FormData,
): Promise<string> {}
