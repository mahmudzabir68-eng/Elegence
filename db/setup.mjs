import pg from "pg";
import { pieces } from "../app/catalog.ts";
import { readFile } from "node:fs/promises";
if (
  process.env.LOCAL_PREVIEW !== "1" ||
  new URL(process.env.DATABASE_URL).hostname !== "127.0.0.1"
)
  throw Error("Local setup only");
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query("begin");
  await client.query(
    await readFile(new URL("schema.sql", import.meta.url), "utf8"),
  );
  for (const [id, p] of pieces.entries()) {
    await client.query(
      "insert into variants(id,name,room,price,size,material,image,stock) values ($1,$2,$3,$4,$5,$6,$7,$8) on conflict do nothing",
      [id, p.name, p.room, p.price * 100, p.size, p.material, p.image, p.stock],
    );
  }
  await client.query(
    "insert into users(contact,role) values ('owner@elegence.test','owner') on conflict do nothing",
  );
  await client.query("commit");
  console.log("Preview schema ready");
} finally {
  await client.end();
}
