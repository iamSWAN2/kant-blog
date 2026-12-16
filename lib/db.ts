import "server-only";
import { Pool } from "pg";
import { readFileSync } from "node:fs";
import { rejects } from "node:assert";

const connectionString = process.env.DATABASE_URL;
const caPath = process.env.DATABASE_CA_PATH;

/**
 * Pool은 DB 연결을 재사용할 수 있는 객체
 */
export const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: true, ca: readFileSync(caPath!, "utf-8") },
  max: 5,
  connectionTimeoutMillis: 10000,
});

pool.on("error", (error) => console.error("DB pool 오류", error.message));
