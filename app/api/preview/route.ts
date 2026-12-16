import { db, current, hash } from "../../db";
import { orderAction } from "./orders";
import { cookies } from "next/headers";
import { randomInt, randomBytes, createHmac } from "node:crypto";
import { mkdir, writeFile, rm } from "node:fs/promises";
import { z } from "zod";
const fail = (message: string, status = 400) =>
  Response.json({ message }, { status });
const ok = () => Response.json({ ok: true });
const contactSchema = z.union([
  z.email().max(190),
  z.string().regex(/^01[3-9]\d{8}$/),
]);
const itemSchema = z.object({
  id: z.number().int().nonnegative(),
  revision: z.number().int().positive(),
  name: z.string().trim().min(2).max(80),
  price: z.number().int().min(1).max(10000000),
  stock: z.number().int().min(0).max(10000),
  material: z.string().trim().min(2).max(80),
  size: z.string().trim().min(2).max(55),
  room: z.number().int().min(0).max(3),
  image: z.string().regex(/^(room|piece)[0-3]$/),
});
async function allowed(key: string, cap: number) {
  const result = await db.query(
    `insert into throttles as t values($1,1,now()+interval '10 minutes')
 on conflict(bucket) do update set hits=case when t.expires<now() then 1 else t.hits+1 end,
 expires=case when t.expires<now() then excluded.expires else t.expires end returning hits`,
    [key],
  );
  return result.rows[0].hits <= cap;
}
export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (
    process.env.LOCAL_PREVIEW !== "1" ||
    !origin ||
    !/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin) ||
    new URL(origin).host !== req.headers.get("host")
  )
    return fail("Local preview only", 403);
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    Number(req.headers.get("content-length") || Infinity) > 16384
  )
    return fail("Invalid request");
  const data = await req.json().catch(() => null);
  if (!data?.action) return fail("Missing action");
  if (["order", "quote", "cancel"].includes(data.action)) {
    if (!(await allowed("preview-orders", 150)))
      return fail("Please retry later.", 429);
    return orderAction(data);
  }
  const jar = await cookies();
  if (data.action === "logout") {
    await db.query("delete from sessions where digest=$1", [
      hash(jar.get("elegence")?.value || ""),
    ]);
    jar.delete("elegence");
    return ok();
  }
  if (["request", "verify"].includes(data.action)) {
    const contact = contactSchema.safeParse(
      String(data.contact).trim().toLowerCase(),
    );
    if (!contact.success)
      return fail("Enter an email or a Bangladesh mobile number.");
    const key = contact.data;
    if (
      !(await allowed(
        data.action + hash(key),
        data.action === "request" ? 5 : 12,
      )) ||
      !(await allowed("local-auth", 100))
    )
      return fail("Too many attempts. Try again in 10 minutes.", 429);
    const digest = (code: string) =>
      createHmac("sha256", process.env.DATABASE_URL!)
        .update(key + ":" + code)
        .digest("hex");
    const file = ".local-otp/" + hash(key) + ".txt";
    if (data.action === "request") {
      const code = String(randomInt(100000, 1000000));
      await db.query(
        `insert into challenges values ($1,$2,now()+interval '5 minutes',0) on conflict(contact) do update set digest=$2,expires=excluded.expires,attempts=0`,
        [key, digest(code)],
      );
      await mkdir(".local-otp", { recursive: true });
      await writeFile(file, code, { mode: 0o600 });
      return ok();
    }
    const valid = await db.query(
      "delete from challenges where contact=$1 and expires>now() and attempts<5 and digest=$2 returning contact",
      [key, digest(String(data.code))],
    );
    if (!valid.rowCount) {
      await db.query(
        "update challenges set attempts=attempts+1 where contact=$1",
        [key],
      );
      return fail("Invalid or expired code.", 401);
    }
    await rm(file, { force: true });
    const token = randomBytes(32).toString("hex");
    await db.query(
      `with u as (insert into users(contact) values ($1) on conflict(contact) do update set contact=excluded.contact returning id)
 insert into sessions select $2,id,now()+interval '8 hours' from u`,
      [key, hash(token)],
    );
    jar.set("elegence", token, {
      httpOnly: true,
      sameSite: "strict",
      path: "/",
      maxAge: 28800,
    });
    return ok();
  }
  const actor = await current();
  if (!actor || !["owner", "manager"].includes(actor.role))
    return fail("Access denied", 403);
  if (!["edit", "add"].includes(data.action)) return fail("Unknown action");
  const parsed = itemSchema.safeParse(data.item);
  if (!parsed.success)
    return fail("Check the product fields and use whole taka for prices.");
  const p = parsed.data;
  const values = [
    p.name,
    p.price * 100,
    p.stock,
    p.material,
    p.size,
    p.room,
    p.image,
  ];
  const conn = await db.connect();
  try {
    await conn.query("begin");
    const changed =
      data.action === "edit"
        ? await conn.query(
            "update variants set name=$1,price=$2,stock=$3,material=$4,size=$5,room=$6,image=$7,revision=revision+1 where id=$8 and revision=$9 returning *",
            [...values, p.id, p.revision],
          )
        : await conn.query(
            "insert into variants(name,price,stock,material,size,room,image) values ($1,$2,$3,$4,$5,$6,$7) returning *",
            values,
          );
    if (!changed.rowCount) {
      await conn.query("rollback");
      return fail("This piece changed. Reload before editing.", 409);
    }
    await conn.query(
      "insert into audit(actor,event,record) values ($1,$2,$3)",
      [actor.id, data.action, changed.rows[0]],
    );
    await conn.query("commit");
    return ok();
  } catch {
    await conn.query("rollback");
    return fail("Could not save. Try again.", 500);
  } finally {
    conn.release();
  }
}
