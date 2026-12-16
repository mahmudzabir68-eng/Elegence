import { Pool } from "pg";
import { cookies } from "next/headers";
import { createHash } from "node:crypto";
import type { pieces } from "./catalog";
export type Piece = (typeof pieces)[number] & { id: number; revision: number };
export const db = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 4,
  connectionTimeoutMillis: 5000,
});
export const hash = (value: string) =>
  createHash("sha256").update(value).digest("hex");
export async function current() {
  const token = (await cookies()).get("elegence")?.value;
  if (!token) return null;
  return (
    (
      await db.query(
        "select u.id,u.contact,u.role from users u join sessions s on s.user_id=u.id where s.digest=$1 and s.expires>now()",
        [hash(token)],
      )
    ).rows[0] ?? null
  );
}
export async function catalog(): Promise<Piece[]> {
  return (
    await db.query(
      "select id,name,room,price/100 as price,size,material,image,stock,revision from variants where active order by id",
    )
  ).rows;
}
