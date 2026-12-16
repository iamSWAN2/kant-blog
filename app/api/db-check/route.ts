import { connection } from "next/server";
import { pool } from "@/lib/db";

export async function GET() {
  // 빌드 시점이 아닌 실제 요청에서 DB를 조회합니다.
  await connection();
  const result = await pool.query("SELECT NOW() AS now");
  return Response.json(result.rows[0]);
}
