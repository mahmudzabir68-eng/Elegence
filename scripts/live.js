const database =
  "https://gen-lang-client-0417244052-default-rtdb.asia-southeast1.firebasedatabase.app/elegence";
export const rooms = JSON.parse(
  document.querySelector("#room-data").textContent,
);
export const base = JSON.parse(document.querySelector("#data").textContent);
export const photo = (p) => p.photo || "/" + p.image + ".webp";
export const escapeText = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        ch
      ],
  );
export const link = (id) =>
  Number(id) < base.length ? "/furniture-" + id : "/design?id=" + id;
export async function records() {
  const response = await fetch(database + ".json", {
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw Error("ক্যাটালগ লোড হয়নি।");
  const changes = (await response.json()) || {};
  const entries = Object.fromEntries(
    base.map((p) => [p.id, { ...p, type: "product" }]),
  );
  for (const [key, item] of Object.entries(changes)) {
    if (!/^p\d{1,15}$/.test(key)) continue;
    const id = key.slice(1);
    if (item.deleted) {
      delete entries[id];
      continue;
    }
    if (!item.name || !rooms[item.room] || (!base[id] && !item.photo)) continue;
    entries[id] = {
      ...base[id],
      ...item,
      id: Number(id),
      stock: 99,
      terms: item.terms || base[id]?.terms || "",
    };
  }
  return entries;
}
export async function readVersion(id) {
  const result = await fetch(database + "/p" + id + ".json", {
    headers: { "X-Firebase-ETag": "true" },
    cache: "no-store",
  });
  if (!result.ok) throw Error("বর্তমান তথ্য পাওয়া যায়নি।");
  return { tag: result.headers.get("etag"), data: await result.json() };
}
export async function saveRecord(user, id, tag, data) {
  if (!tag) throw Error("আবার খুলে চেষ্টা করুন।");
  const token = await user.getIdToken();
  const result = await fetch(
    database + "/p" + id + ".json?auth=" + encodeURIComponent(token),
    {
      method: "PUT",
      headers: { "If-Match": tag, "Content-Type": "application/json" },
      body: JSON.stringify(data),
    },
  );
  if (result.status === 412)
    throw Error("অন্য জায়গা থেকে তথ্য বদলেছে। পেজ রিলোড করুন।");
  if (!result.ok) throw Error("সংরক্ষণ হয়নি। লগইন ও অনুমতি যাচাই করুন।");
}
export async function compress(file) {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 12 * 1024 * 1024
  )
    throw Error("১২ এমবির মধ্যে JPG, PNG বা WebP ছবি দিন।");
  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    for (const bound of [1280, 960, 720, 540]) {
      const scale = Math.min(1, bound / Math.max(image.width, image.height));
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      canvas
        .getContext("2d")
        .drawImage(image, 0, 0, canvas.width, canvas.height);
      const encoded = canvas.toDataURL("image/webp", 0.8);
      if (
        encoded.startsWith("data:image/webp;base64,") &&
        encoded.length < 300000
      )
        return encoded;
    }
    throw Error("আরও ছোট ছবি দিন।");
  } finally {
    image.close();
  }
}
