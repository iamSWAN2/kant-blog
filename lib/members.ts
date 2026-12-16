import { connection } from "next/server";
import { pool } from "@/lib/db";
import { Member } from "@/lib/types";

// DB를 거치기 전에 id 값이 양의 정수가 맞는지 먼저 판단하는 함수
export function isValidMemberId(id: number): boolean {
  if (Number.isInteger(id) && id > 0) {
    return true;
  } else {
    return false;
  }
}

// 회원 전체 데이터 반환
export async function getMembers(): Promise<Member[]> {
  await connection(); // 화면이 정적으로 굳지 않도록 사용자 요청(접속)시 새로 렌더링
  const result = await pool.query<Member>(
    "SELECT id, email, name, created_at FROM public.members ORDER BY id DESC", // 보안의 이유로 SELECT * 하지않고 password 제외
  );
  return result.rows;
}

// 특정 회원 데이터 반환
export async function getMember(id: number): Promise<Member | undefined> {
  // 유효하지 않은 번호면 DB에 쿼리하지 않고 바로 undefined로 종료
  if (!isValidMemberId(id)) {
    return undefined; // undefined 반환시 not-found 연계
  }
  await connection(); // 화면이 정적으로 굳지 않도록 사용자 요청(접속)시 새로 렌더링
  const result = await pool.query<Member>(
    "SELECT id, email, name, created_at FROM public.members WHERE id = $1",
    [id],
  );
  return result.rows[0];
}
