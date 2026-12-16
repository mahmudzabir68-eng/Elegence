import { cookies } from "next/headers";
import { z } from "zod";
import { current, db, hash } from "../../db";
import { areas } from "../../catalog";
const schema = z
  .object({
    action: z.enum(["quote", "order", "cancel"]),
    key: z.uuid(),
    items: z
      .array(
        z.object({ id: z.int().nonnegative(), qty: z.int().min(1).max(100) }),
      )
      .min(1)
      .max(50),
    city: z.enum(["Dhaka", "Chattogram"]),
    area: z.string(),
    assembly: z.boolean(),
    expected: z.int().optional(),
    method: z.enum(["Cash on delivery", "bKash", "Nagad", "Card"]),
  })
  .strict();
const fail = (message: string, status = 409) =>
  Response.json({ message }, { status });
export async function orderAction(raw: unknown) {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return fail("Check the order details.", 400);
  const data = parsed.data;
  if (
    !areas[data.city].includes(data.area) ||
    new Set(data.items.map((i) => i.id)).size !== data.items.length
  )
    return fail("Check the delivery area and quantities.", 400);
  const account = await current();
  const jar = await cookies();
  const guest = jar.get("preview-guest")?.value;
  if (!account && !guest) {
    if (data.action !== "quote") return fail("Start a new review.", 403);
    jar.set("preview-guest", crypto.randomUUID(), {
      sameSite: "strict",
      httpOnly: true,
      path: "/",
      maxAge: 86400,
    });
  }
  const client = await db.connect();
  try {
    await client.query("begin");
    const reject = async (message: string, status = 409) => {
      await client.query("rollback");
      return fail(message, status);
    };
    if (data.action !== "quote") {
      await client.query("select pg_advisory_xact_lock(hashtext($1))", [
        data.key,
      ]);
      const order = (
        await client.query("select * from orders where id=$1 for update", [
          data.key,
        ])
      ).rows[0];
      if (order) {
        if (
          order.customer
            ? account?.id !== order.customer
            : !guest || order.snapshot.guest !== hash(guest)
        )
          return await reject("Access denied.", 403);
        if (data.action === "cancel" && order.status !== "Cancelled") {
          for (const i of order.snapshot.items)
            await client.query(
              "update variants set stock=stock+$1,revision=revision+1 where id=$2",
              [i.qty, i.id],
            );
          await client.query(
            "update orders set status='Cancelled' where id=$1",
            [order.id],
          );
        }
        await client.query("commit");
        return Response.json({
          id: order.id,
          total: Number(order.total) / 100,
          status: data.action === "cancel" ? "Cancelled" : order.status,
        });
      }
      if (data.action === "cancel")
        return await reject("Order not found.", 404);
    }
    let total =
      (data.city === "Dhaka" ? 80000 : 180000) + (data.assembly ? 50000 : 0);
    const items = [];
    for (const i of [...data.items].sort((a, b) => a.id - b.id)) {
      const row = (
        await client.query(
          "select id,name,material,price,stock from variants where id=$1 and active for update",
          [i.id],
        )
      ).rows[0];
      if (!row || row.stock < i.qty)
        return await reject(
          "Stock changed. Return to your bag to adjust quantities.",
        );
      total += row.price * i.qty;
      items.push({
        id: i.id,
        name: row.name,
        material: row.material,
        price: row.price,
        qty: i.qty,
      });
    }
    if (data.action === "order") {
      if (data.method !== "Cash on delivery")
        return await reject(
          "Online payment requires gateway credentials.",
          422,
        );
      if (total !== data.expected)
        return await reject("Prices changed. Review the new total first.");
      for (const i of items)
        await client.query(
          "update variants set stock=stock-$1,revision=revision+1 where id=$2",
          [i.qty, i.id],
        );
      await client.query(
        "insert into orders (id,customer,total,snapshot) values ($1,$2,$3,$4)",
        [
          data.key,
          account?.id ?? null,
          total,
          {
            items,
            city: data.city,
            area: data.area,
            assembly: data.assembly,
            method: data.method,
            guest: account ? null : hash(guest!),
          },
        ],
      );
    }
    await client.query("commit");
    return Response.json({
      id: data.key,
      total: total / 100,
      status: data.action === "order" ? "Sample order" : "Reviewed",
    });
  } catch {
    await client.query("rollback");
    return fail("Order unavailable. Please retry.", 500);
  } finally {
    client.release();
  }
}
