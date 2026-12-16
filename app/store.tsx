"use client";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Search,
  Heart,
  ShoppingBag,
  Menu,
  X,
  Plus,
  Minus,
  Home,
  Armchair,
  ZoomIn,
  Check,
  Layers,
  Trash2,
  UserRound,
} from "lucide-react";
import type { Piece } from "./db";
import { rooms, money, areas, roomKeys } from "./catalog";

const product = (n: number) =>
  "/product/" +
  (["piece0", "piece1", "piece2", "piece3", "room1", "room2", "room3"][n] ||
    "item-" + n);
const shop = (n: number) => "/shop/" + roomKeys[n];
type Bag = Record<number, number>;
function useLocal<T>(key: string, initial: T) {
  const [state, set] = useState(initial);
  useEffect(() => {
    try {
      const item = localStorage.getItem(key);
      if (item) set(JSON.parse(item));
    } catch {}
  }, [key]);
  return [
    state,
    (v: T) => {
      set(v);
      try {
        localStorage.setItem(key, JSON.stringify(v));
      } catch {}
    },
  ] as const;
}
function Hero({ pieces }: { pieces: Piece[] }) {
  const [slide, change] = useState(0);
  return (
    <section className="hero" aria-label="Room collections">
      <div className="copy" aria-live="polite">
        <small>The room series</small>
        <h1>
          {rooms[slide]}
          <br />
          <em>Collection</em>
        </h1>
        <p>
          {
            [
              "A low linen sofa, a walnut table and an open-frame chair for the living room.",
              "A low walnut bed with a padded linen headboard for reading in bed.",
              "An oval walnut table with rounded edges and room for six chairs.",
            ][slide]
          }
        </p>
        <Link className="cta" href={shop(slide)}>
          Shop collection <ArrowRight />
        </Link>
      </div>
      <figure>
        <img
          key={slide}
          className={"scene s" + slide}
          src={slide ? "/room" + slide + ".webp" : "/hero.webp"}
          alt={"Sample " + rooms[slide] + " interior"}
          fetchPriority="high"
        />
        {slide === 0 &&
          [0, 1, 2].map((n) => (
            <Link
              href={product(n)}
              key={n}
              className={"spot spot" + n}
              aria-label={pieces[n].name}
            >
              <Plus />
              <span>{pieces[n].name}</span>
            </Link>
          ))}
      </figure>
      <div className="controls">
        <div className="progress">
          0{slide + 1}
          <div>
            <i style={{ left: slide * 33.333 + "%" }} />
          </div>
          03
        </div>
        <div className="flex gap-3">
          <button
            aria-label="Previous collection"
            onClick={() => change((slide + 2) % 3)}
          >
            <ArrowLeft />
          </button>
          <button
            aria-label="Next collection"
            onClick={() => change((slide + 1) % 3)}
          >
            <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  );
}
export default function Store({
  view,
  id,
  room,
  pieces: entries,
}: {
  view: string;
  id: number;
  room?: string;
  pieces: Piece[];
}) {
  const pieces: Piece[] = [];
  for (const item of entries) pieces[item.id] = item;
  const ids = entries.map((p) => p.id).filter((i) => i !== 3);
  const [saved, save] = useLocal<number[]>("elegence-preview-saved", []);
  const [bag, setBag] = useLocal<Bag>("elegence-preview-bag", {});
  const [panel, open] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, search] = useState("");
  const [sort, order] = useState("");
  const [limit, price] = useState(100000);
  const [zoom, setZoom] = useState("");
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("offline", update);
    window.addEventListener("online", update);
    return () => {
      window.removeEventListener("offline", update);
      window.removeEventListener("online", update);
    };
  }, []);
  useEffect(() => {
    if (panel) dialog.current?.showModal();
    else dialog.current?.close();
  }, [panel]);
  const inBag = pieces.map((_, n) => n).filter((n) => bag[n] > 0);
  const count = inBag.reduce((s, n) => s + bag[n], 0);
  const total = inBag.reduce((s, n) => s + bag[n] * pieces[n].price, 0);
  const change = (n: number, qty: number) =>
    setBag({ ...bag, [n]: Math.max(0, Math.min(qty, pieces[n].stock)) });
  function favorite(n: number) {
    return (
      <button
        className="fav"
        aria-label={"Save " + pieces[n].name}
        aria-pressed={saved.includes(n)}
        onClick={() =>
          save(saved.includes(n) ? saved.filter((v) => v !== n) : [...saved, n])
        }
      >
        <Heart fill={saved.includes(n) ? "currentColor" : "none"} />
      </button>
    );
  }
  function grid(list: number[]) {
    return (
      <div className="grid">
        {list.map((n) => {
          const p = pieces[n];
          return (
            <article key={n}>
              <Link href={product(n)}>
                <img
                  loading="lazy"
                  src={"/" + p.image + ".webp"}
                  alt={p.material + " " + p.name}
                />
                <h3>{p.name}</h3>
                {money(p.price)}
              </Link>
              {favorite(n)}
            </article>
          );
        })}
      </div>
    );
  }
  const home = view === "home",
    checkout = view === "checkout";
  const p = pieces[id];
  const filtered = (view === "saved" ? saved.filter((n) => pieces[n]) : ids)
    .filter(
      (n) =>
        (view !== "shop" || !room || rooms[pieces[n].room] === room) &&
        pieces[n].price <= limit,
    )
    .sort((a, b) =>
      sort
        ? (pieces[a].price - pieces[b].price) * (sort === "low" ? 1 : -1)
        : 0,
    );
  const hits = pieces
    .map((_, n) => n)
    .filter((n) =>
      [pieces[n].name, pieces[n].material, rooms[pieces[n].room]]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    );
  const links = (
    <>
      <Link href="/shop">Furniture</Link>
      <button onClick={() => open("Rooms")}>
        Rooms <ChevronDown size={15} />
      </button>
      <Link href="/studio">Design Studio</Link>
    </>
  );
  const bagLink = (
    <Link
      href="/bag"
      aria-label={"Bag, " + count + " items"}
      className="relative"
    >
      <ShoppingBag />
      {count > 0 && <b>{count}</b>}
    </Link>
  );
  const searchButton = (
    <button aria-label="Search" onClick={() => open("Search")}>
      <Search />
    </button>
  );
  const lines = inBag.map((n) => (
    <div className="line" key={n}>
      <Link href={product(n)}>
        <img src={"/" + pieces[n].image + ".webp"} alt={pieces[n].name} />
      </Link>
      <div className="grow">
        {pieces[n].name}
        <p>{pieces[n].material}</p>
        {checkout ? (
          "Qty " + bag[n]
        ) : (
          <div className="row">
            <button
              aria-label="Decrease quantity"
              disabled={bag[n] <= 1}
              onClick={() => change(n, bag[n] - 1)}
            >
              <Minus />
            </button>
            {bag[n]}
            <button
              aria-label="Increase quantity"
              disabled={bag[n] >= pieces[n].stock}
              onClick={() => change(n, bag[n] + 1)}
            >
              <Plus />
            </button>
            <button aria-label="Remove item" onClick={() => change(n, 0)}>
              <Trash2 />
            </button>
          </div>
        )}
      </div>
      {money(bag[n] * pieces[n].price)}
    </div>
  ));
  return (
    <>
      <header>
        <nav className="desktop">{links}</nav>
        <button
          className="mobile"
          aria-label="Menu"
          onClick={() => open("Menu")}
        >
          <Menu />
        </button>
        <Link href="/" className="brand">
          <svg viewBox="0 0 36 40" aria-hidden="true">
            <path
              d="M2 38V18a16 16 0 0 1 32 0H8a10 10 0 0 1 20 0M8 18v14h26v6H2M8 24h20v3H8"
              fill="none"
              stroke="currentColor"
            />
          </svg>
          Elegence
        </Link>
        <nav>
          {searchButton}
          <Link className="desktop" href="/account" aria-label="Account">
            <UserRound />
          </Link>
          <Link className="desktop" href="/saved" aria-label="Saved">
            <Heart />
          </Link>
          {bagLink}
        </nav>
      </header>
      {offline && (
        <div role="alert">Offline · Reconnect to load more pages.</div>
      )}
      <main>
        {home ? (
          <>
            <Hero pieces={pieces} />
            <section className="wrap">
              <div className="heading">
                <h2>
                  Shop by <em>Room</em>
                </h2>
                <Link href="/shop">
                  View all furniture <ArrowRight />
                </Link>
              </div>
              <div className="grid rooms">
                {rooms.map((r, n) => (
                  <Link key={r} href={shop(n)}>
                    <img src={"/room" + n + ".webp"} alt={r} />
                    <h3>
                      <small>0{n + 1}</small>
                      {r}
                      <ArrowRight />
                    </h3>
                  </Link>
                ))}
              </div>
              <div className="heading">
                <h2>
                  Selected <em>Furniture</em>
                </h2>
              </div>
              {grid([0, 1, 2, 4])}
              <div className="studio">
                <img
                  loading="lazy"
                  src="/room3.webp"
                  alt="Sample study with walnut desk"
                />
                <div>
                  <small>Design Studio</small>
                  <h2>Interiors & Exteriors</h2>
                  <Link className="cta" href="/studio">
                    Explore the studio <ArrowRight />
                  </Link>
                </div>
              </div>
            </section>
          </>
        ) : (
          <section className="wrap inner">
            <Link
              className="back"
              href={p ? shop(p.room) : checkout ? "/bag" : "/"}
            >
              <ArrowLeft />
              {p ? rooms[p.room] : checkout ? "Bag" : "Home"}
            </Link>
            <small>Preview · Sample products, photos & prices</small>
            {(view === "shop" || view === "saved") && (
              <>
                <h1>
                  {view === "saved"
                    ? "Saved furniture"
                    : room || "All furniture"}
                </h1>
                {view === "shop" && (
                  <div className="filters">
                    <button onClick={() => open("Rooms")}>
                      {room || "All rooms"} <ChevronDown />
                    </button>
                    <select
                      aria-label="Price range"
                      value={limit}
                      onChange={(e) => price(+e.target.value)}
                    >
                      <option value={100000}>All prices</option>
                      {[30000, 50000, 70000].map((v) => (
                        <option key={v} value={v}>
                          Up to {money(v)}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Sort"
                      value={sort}
                      onChange={(e) => order(e.target.value)}
                    >
                      <option value="">Featured</option>
                      <option value="low">Price ↑</option>
                      <option value="high">Price ↓</option>
                    </select>
                  </div>
                )}
                {filtered.length ? (
                  grid(filtered)
                ) : view === "saved" ? (
                  <>
                    <p>Tap the heart on a piece to save it here.</p>
                    <Link className="cta" href="/shop">
                      Browse furniture
                    </Link>
                  </>
                ) : (
                  <button className="cta" onClick={() => price(100000)}>
                    No matches · Reset price
                  </button>
                )}
              </>
            )}
            {p && (
              <div className="split">
                <button
                  className="photo"
                  aria-label="Zoom product"
                  onClick={() => {
                    setZoom("/" + p.image + ".webp");
                    open("Zoom");
                  }}
                >
                  <img src={"/" + p.image + ".webp"} alt={p.name} />
                  <ZoomIn />
                </button>
                <div>
                  <h1>{p.name}</h1>
                  <h3>{money(p.price)}</h3>
                  <p>Finish · {p.material}</p>
                  {(id === 0 || id === 3) && (
                    <div className="row">
                      {[0, 3].map((n) => (
                        <Link
                          className={"swatch tone" + n}
                          key={n}
                          href={product(n)}
                          aria-label={pieces[n].material}
                          aria-current={id === n}
                        />
                      ))}
                    </div>
                  )}
                  <p>{p.stock} in stock · Sample inventory</p>
                  <div className="row purchase">
                    <button
                      className="cta grow"
                      disabled={(bag[id] || 0) >= p.stock}
                      onClick={() => {
                        change(id, (bag[id] || 0) + 1);
                        open("Added to bag");
                      }}
                    >
                      {(bag[id] || 0) >= p.stock
                        ? "All available units in bag"
                        : "Add to bag"}{" "}
                      <ShoppingBag />
                    </button>
                    {favorite(id)}
                  </div>
                  <details open>
                    <summary>Dimensions</summary>
                    {p.size} cm (W × D × H)
                  </details>
                  <details>
                    <summary>Care</summary>Use a dry, soft cloth. Blot spills
                    promptly and avoid abrasive cleaners.
                  </details>
                  <details>
                    <summary>Delivery & warranty</summary>Preview delivery fees
                    at checkout. Final terms and warranty are awaiting business
                    details.
                  </details>
                </div>
              </div>
            )}
            {(view === "bag" || checkout) && (
              <>
                <h1>{checkout ? "Checkout" : "Shopping bag"}</h1>
                {!count ? (
                  <>
                    <p>Your bag is empty.</p>
                    <Link href="/shop" className="cta">
                      Explore furniture
                    </Link>
                  </>
                ) : checkout ? (
                  <Checkout
                    total={total}
                    items={inBag.map((id) => ({ id, qty: bag[id] }))}
                  >
                    {lines}
                  </Checkout>
                ) : (
                  <div className="basket">
                    {lines}
                    <h3>Subtotal {money(total)}</h3>
                    <Link className="cta" href="/checkout">
                      Preview checkout <ArrowRight />
                    </Link>
                  </div>
                )}
              </>
            )}
          </section>
        )}
      </main>

      <footer>
        Elegence · Phase 1 preview · All images, products and prices are
        samples.
      </footer>
      <nav className="bottom mobile">
        <Link href="/">
          <Home />
          Home
        </Link>
        <Link href="/shop">
          <Armchair />
          Shop
        </Link>
        <Link href="/studio">
          <Layers />
          Studio
        </Link>
        <Link href="/saved">
          <Heart />
          Saved
        </Link>
        <Link href="/bag">
          <ShoppingBag />
          Bag ({count})
        </Link>
      </nav>
      <dialog
        ref={dialog}
        className={panel === "Zoom" ? "zoom" : ""}
        onCancel={() => open("")}
        onClick={(e) => {
          if (
            e.target === e.currentTarget ||
            (e.target as Element).closest("a")
          )
            open("");
        }}
      >
        <div>
          <div className="between">
            <h2>{panel}</h2>
            <button aria-label="Close" onClick={() => open("")}>
              <X />
            </button>
          </div>
          {panel === "Menu" && (
            <>
              {links}
              <Link href="/account">Account</Link>
            </>
          )}
          {panel === "Rooms" && (
            <>
              <Link href="/shop">All furniture</Link>
              {rooms.map((r, i) => (
                <Link key={r} href={shop(i)}>
                  {r}
                </Link>
              ))}
            </>
          )}
          {panel === "Search" && (
            <>
              <input
                autoFocus
                placeholder="Search furniture, rooms or materials"
                aria-label="Search furniture"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
              {hits.map((n) => (
                <Link key={n} href={product(n)}>
                  <img
                    width="56"
                    src={"/" + pieces[n].image + ".webp"}
                    alt=""
                  />
                  {pieces[n].name} · {pieces[n].material}
                </Link>
              ))}
              {!hits.length && <p>No matching pieces. Try “linen”.</p>}
            </>
          )}
          {panel === "Zoom" && (
            <img className="w-full" src={zoom} alt={p?.name} />
          )}
          {panel === "Added to bag" && (
            <>
              <p>
                {p.name} · {p.material}
              </p>
              <Link className="cta" href="/bag">
                View bag ({count}) <ArrowRight />
              </Link>
              <Link href="/shop">Continue shopping</Link>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}

function Checkout({
  children,
  total,
  items,
}: {
  children: React.ReactNode;
  total: number;
  items: { id: number; qty: number }[];
}) {
  const [city, setCity] = useState<keyof typeof areas>("Dhaka");
  const [assembly, toggle] = useState(false);
  const [review, setReview] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [checked, setChecked] = useState(0);
  const draft = useRef({ key: "", method: "", area: "" });
  async function submit(action: "quote" | "order" | "cancel", details = "") {
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch("/api/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          ...draft.current,
          city,
          assembly,
          items,
          expected: checked * 100,
        }),
      });
      const result = await res.json();
      if (!res.ok) {
        setMessage(result.message);
        return;
      }
      if (action === "quote") {
        setReview(details);
        setChecked(result.total);
      }
      if (action === "order") localStorage.removeItem("elegence-preview-bag");
      setStatus(result.status);
    } catch {
      setMessage("Connection interrupted. Please retry.");
    } finally {
      setBusy(false);
    }
  }
  const fee = city === "Dhaka" ? 800 : 1800;
  if (status === "Sample order" || status === "Cancelled")
    return (
      <div className="basket">
        <h3>{status}</h3>
        <p>Reference {draft.current.key}</p>
        {children}
        <h3>Sample total {money(checked)}</h3>
        <p>No payment or delivery will take place.</p>
        {message && <p role="alert">{message}</p>}
        {status !== "Cancelled" && (
          <button disabled={busy} onClick={() => submit("cancel")}>
            Cancel sample order
          </button>
        )}
        <a className="cta" href="/shop">
          Continue shopping
        </a>
      </div>
    );
  return (
    <div className="split">
      <form
        onChange={() => {
          setReview("");
          setMessage("");
        }}
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          draft.current = {
            key: crypto.randomUUID(),
            area: String(data.get("area")),
            method: String(data.get("method")),
          };
          submit(
            "quote",
            ["name", "phone", "address", "area", "district", "method"]
              .map((k) => data.get(k))
              .join(" · "),
          );
        }}
      >
        <fieldset disabled={busy}>
          <h3>Delivery details</h3>
          <p>
            Use fictional details. Name, phone and street stay in this browser.
            The local server checks items, area, assembly and payment
            preference.
          </p>
          <label>
            Full name
            <input autoComplete="off" required name="name" pattern=".*\S.*" />
          </label>
          <label>
            Phone
            <input
              name="phone"
              type="tel"
              autoComplete="off"
              pattern="(\+?88)?01[3-9][0-9]{8}"
              placeholder="01XXXXXXXXX"
              required
            />
          </label>
          <div className="row">
            <label>
              District
              <select
                name="district"
                value={city}
                onChange={(e) => setCity(e.target.value as keyof typeof areas)}
              >
                {Object.keys(areas).map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
            <label>
              Area
              <select
                key={city}
                name="area"
                aria-label="Area"
                required
                defaultValue=""
              >
                <option value="">Choose area</option>
                {areas[city].map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Street address
            <input
              autoComplete="off"
              name="address"
              required
              pattern=".*\S.*"
            />
          </label>
          <label>
            <input
              type="checkbox"
              checked={assembly}
              onChange={(e) => toggle(e.target.checked)}
            />{" "}
            Include assembly (+৳500)
          </label>
          <label>
            Payment preference
            <select name="method">
              <option>Cash on delivery</option>
              <option>bKash</option>
              <option>Nagad</option>
              <option>Card</option>
            </select>
          </label>
          <button className="cta">
            Review details <ArrowRight />
          </button>
        </fieldset>
        {message && <p role="alert">{message}</p>}
        {review && (
          <div role="status">
            <Check /> {review}
            <p>Preview complete. No order placed or payment taken.</p>
            <h3>Server total {money(checked)}</h3>
            {draft.current.method === "Cash on delivery" ? (
              <button
                type="button"
                className="cta"
                disabled={busy}
                onClick={() => submit("order")}
              >
                Place sample COD order
              </button>
            ) : (
              <p>
                Online payments are unavailable until the merchant sandbox is
                connected.
              </p>
            )}
          </div>
        )}
      </form>
      <aside>
        <h3>Order summary</h3>
        {children}
        <p>Subtotal {money(total)}</p>
        <p>Sample delivery {money(fee)}</p>
        {assembly && <p>Assembly ৳500</p>}
        <h3>Estimated total {money(total + fee + (assembly ? 500 : 0))}</h3>
      </aside>
    </div>
  );
}
