"use client";
import { useState } from "react";
import type { Piece } from "../db";
import { rooms } from "../catalog";
export default function Account({
  user,
  items,
}: {
  user: { contact: string; role: string } | null;
  items: Piece[];
}) {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [selected, select] = useState(0);
  const item = items[selected];
  async function post(data: Record<string, unknown>) {
    setBusy(true);
    setMessage("");
    try {
      const result = await fetch("/api/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!result.ok) {
        setMessage((await result.json()).message);
        return;
      }
      if (data.action === "request") setSent(true);
      else window.location.reload();
    } catch {
      setMessage("Connection failed. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="account">
      <h1>{items.length ? "Product catalogue" : "My account"}</h1>
      {message && <p role="alert">{message}</p>}
      {!user ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            post({
              action: sent ? "verify" : "request",
              ...Object.fromEntries(new FormData(e.currentTarget)),
            });
          }}
        >
          <label>
            Email or mobile number
            <input name="contact" required readOnly={sent} />
          </label>
          {sent && (
            <>
              <p>
                Check the newest file in the local .local-otp folder. The code
                expires in five minutes.
              </p>
              <label>
                Verification code
                <input
                  name="code"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  required
                />
              </label>
            </>
          )}
          <button className="cta" disabled={busy}>
            {sent ? "Sign in" : "Create local code"}
          </button>
          {sent && (
            <button type="button" onClick={() => setSent(false)}>
              Start again
            </button>
          )}
        </form>
      ) : (
        <>
          <div className="between">
            <p>
              {user.contact} · {user.role}
            </p>
            <button onClick={() => post({ action: "logout" })}>Sign out</button>
          </div>
          {items.length > 0 && (
            <form
              key={selected}
              onSubmit={(e) => {
                e.preventDefault();
                const fields = Object.fromEntries(
                  new FormData(e.currentTarget),
                );
                post({
                  action: item ? "edit" : "add",
                  item: {
                    ...fields,
                    id: item?.id ?? 0,
                    revision: item?.revision ?? 1,
                    room: Number(fields.room),
                    price: Number(fields.price),
                    stock: Number(fields.stock),
                  },
                });
              }}
            >
              <label>
                Catalogue entry
                <select
                  value={selected}
                  onChange={(e) => select(Number(e.target.value))}
                >
                  {items.map((x, i) => (
                    <option key={x.id} value={i}>
                      {x.name} · {x.material}
                    </option>
                  ))}
                  <option value={-1}>+ New product</option>
                </select>
              </label>
              <label>
                Product name
                <input name="name" required defaultValue={item?.name} />
              </label>
              <label>
                Material
                <input name="material" required defaultValue={item?.material} />
              </label>
              <label>
                Dimensions in cm
                <input name="size" required defaultValue={item?.size} />
              </label>
              <div className="row">
                <label>
                  Price in BDT
                  <input
                    name="price"
                    type="number"
                    min="1"
                    required
                    defaultValue={item?.price}
                  />
                </label>
                <label>
                  Stock
                  <input
                    name="stock"
                    type="number"
                    min="0"
                    required
                    defaultValue={item?.stock}
                  />
                </label>
              </div>
              <div className="row">
                <label>
                  Room
                  <select name="room" defaultValue={item?.room}>
                    {rooms.map((r, i) => (
                      <option key={r} value={i}>
                        {r}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Sample photo
                  <select name="image" defaultValue={item?.image}>
                    {[
                      "piece0",
                      "piece1",
                      "piece2",
                      "piece3",
                      "room0",
                      "room1",
                      "room2",
                      "room3",
                    ].map((k) => (
                      <option key={k}>{k}</option>
                    ))}
                  </select>
                </label>
              </div>
              <button className="cta" disabled={busy}>
                Save product
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
}
