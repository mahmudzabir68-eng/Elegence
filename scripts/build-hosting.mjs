import { mkdir, copyFile, writeFile, readFile } from "node:fs/promises";
const dir = "hosting-bn";
await mkdir(dir, { recursive: true });
import { spaces, designs } from "./collection.mjs";
import credits from "./credits.json" with { type: "json" };
const rooms = spaces.map((s) => s[0]);
const paths = spaces.map((s) => s[1]);
const covers = spaces.map((s) => s[2]);
const pieces = designs.map(([key, room, name, material, terms], id) => ({
  name,
  room,
  id,
  material,
  terms,
  image: "design-" + key,
  stock: 99,
  source: credits[key],
}));
for (const p of pieces)
  await copyFile("public/" + p.image + ".webp", dir + "/" + p.image + ".webp");
await copyFile(
  "node_modules/@fontsource/dm-sans/files/dm-sans-latin-400-normal.woff2",
  dir + "/dm-sans.woff2",
);
for (const w of [400, 600])
  await copyFile(
    "node_modules/@fontsource/noto-sans-bengali/files/noto-sans-bengali-bengali-" +
      w +
      "-normal.woff2",
    dir + "/bn" + w + ".woff2",
  );
await copyFile(
  "node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2",
  dir + "/cormorant-garamond.woff2",
);
for (const ext of ["css", "js"])
  await copyFile("scripts/storefront." + ext, dir + "/catalogue." + ext);
const roomLink = (i) => "/room-" + paths[i];
const product = (i) => "/furniture-" + i;
const actions = (i) =>
  `<div class="actions"><button data-save="${i}">রাখুন</button><button data-compare="${i}">তুলনা</button></div>`;
const cards = (list) =>
  list
    .map(
      (p) =>
        `<article data-name="${p.name} ${p.terms} ${p.material} ${rooms[p.room]} বোর্ড" data-material="${p.material}"><a href="${product(p.id)}"><img loading="lazy" src="/${p.image}.webp" alt="${p.name}"><h3>${p.name}</h3></a><p>${p.material}</p>${actions(p.id)}</article>`,
    )
    .join("");
const header = `<header><a class="brand" href="/">Elegence</a><form role="search" action="/catalogue"><input type="search" name="q" aria-label="আসবাব খুঁজুন" placeholder="আলমারি, খাট, টিভি ইউনিট…"><button>খুঁজুন</button></form><div class="utilities"><button data-open="save">পছন্দ</button><button data-open="compare">তুলনা</button><button data-open="bag">ব্যাগ</button></div></header><nav><a href="/catalogue">সব আসবাব</a><a href="/custom">নিজের মাপে তৈরি</a><a href="/room-baby-room">বেবি রুম</a><a href="/interior">ইন্টেরিয়র ডিজাইন</a></nav>`;
const write = (file, title, body) =>
  writeFile(
    dir + "/" + file + ".html",
    `<!doctype html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${title} · Elegence</title><link rel="stylesheet" href="/catalogue.css"><script type="module" src="/sync.js"></script></head><body><script type="application/json" id="room-data">${JSON.stringify(rooms)}</script><script type="application/json" id="paths">${JSON.stringify(paths)}</script><script type="application/json" id="data">${JSON.stringify(pieces)}</script>${header}<dialog aria-labelledby="panel-title"><div class="heading"><h2 id="panel-title"></h2><button id="close">বন্ধ করুন</button></div><div id="contents"></div></dialog><div role="status" id="notice"></div><main>${body}</main><footer><a class="brand" href="/">Elegence</a><p>নকশার ধারণা দিতে Unsplash-এর ছবি ব্যবহার করা হয়েছে। <a href="/sources">ছবির উৎস</a></p><a href="tel:+8801324679931">কল করুন ০১৩২৪৬৭৯৯৩১</a></footer></body></html>`,
  );
const feature = (title, text, action, link, img) =>
  `<section class="feature"><div><h1>${title}</h1><p>${text}</p><a class="button" href="${link}">${action} →</a></div><figure><img src="/${img}.webp" alt="${title}"><figcaption>ডিজাইনের অনুপ্রেরণা</figcaption></figure></section>`;
const gallery = rooms
  .map(
    (r, i) =>
      `<a href="${roomLink(i)}"><img src="/${pieces[covers[i]].image}.webp" alt=""><h3>${r} ↗</h3></a>`,
  )
  .join("");
const note = "<p>পছন্দের নকশা বেছে নিজের মাপ ও ফিনিশ জানান।</p>";
await write(
  "index",
  "বোর্ডের আসবাব ও ইন্টেরিয়র",
  feature(
    "আপনার ঘরের মাপে বোর্ডের আসবাব",
    "রান্নাঘরের ক্যাবিনেট থেকে শিশুর ঘরের খেলনার তাক, আপনার পছন্দের নকশায় বানাই।",
    "সব নকশা দেখুন",
    "/catalogue",
    pieces[7].image,
  ) +
    `<section><div class="heading"><h2>ঘর অনুযায়ী বাছুন</h2><a href="/catalogue">সব আসবাব →</a></div><div class="rooms">${gallery}</div></section><section class="feature reverse"><figure><img loading="lazy" src="/${pieces[1].image}.webp" alt="বসার ঘরের আসবাব"><figcaption>ডিজাইনের অনুপ্রেরণা</figcaption></figure><div><h2>পুরো ঘরের ইন্টেরিয়র</h2><p>একই ঘরে বসার জায়গা, টিভি ইউনিট আর স্টোরেজ কোথায় রাখবেন, একসঙ্গে পরিকল্পনা করুন।</p><a class="button" href="/interior">ইন্টেরিয়রের কাজ দেখুন →</a></div></section><section id="pieces"><h2>আসবাবের নকশা</h2>${note}<div class="grid">${cards([9, 10, 16, 13, 0, 4, 5, 6, 25, 28, 32, 39].map((i) => pieces[i]))}</div></section>`,
);
for (const i of [-1, ...rooms.keys()]) {
  const title = rooms[i] || "সব আসবাব";
  await write(
    i < 0 ? "catalogue" : roomLink(i).slice(1),
    title,
    `<section><a href="/">প্রথম পাতা</a><h1>${title}</h1>${i >= 0 ? `<p>${spaces[i][3]}</p><a href="/interior?item=${i}#brief">এই ঘরের ইন্টেরিয়র নিয়ে কথা বলুন →</a>` : ""}<div class="links">${rooms.map((r, k) => `<a href="${roomLink(k)}">${r}</a>`).join("")}</div><div class="tools"><span id="count" role="status"></span><label>ফিনিশ <select id="material"><option value="">সব</option><option>ওক</option><option>ওয়ালনাট</option><option>আইভরি</option><option>ম্যাট সাদা</option></select></label></div><div class="grid" id="results">${cards(pieces.filter((p) => i < 0 || p.room === i))}</div><p id="empty" hidden>এমন কোনো আসবাব পাওয়া যায়নি। <a href="/catalogue">সব দেখুন</a></p></section>`,
  );
}
for (const p of pieces)
  await write(
    product(p.id).slice(1),
    p.name,
    `<section><a href="${roomLink(p.room)}">← ${rooms[p.room]}</a><div class="detail"><img src="/${p.image}.webp" alt="${p.name}"><div><small>ডিজাইনের অনুপ্রেরণা</small><h1>${p.name}</h1><dl><dt>প্রস্তাবিত ফিনিশ</dt><dd>${p.material}</dd><dt>মাপ</dt><dd>আপনার জায়গা অনুযায়ী</dd></dl><a class="button" href="/custom?item=${p.id}">নিজের মাপ ও রং দিন →</a><div class="purchase"><button data-add="${p.id}">ব্যাগে রাখুন</button>${actions(p.id)}</div><a href="/${p.image}.webp">বড় ছবি দেখুন ↗</a></div></div></section><section><h2>আরও নকশা</h2><div class="grid">${cards(
      pieces
        .filter((x) => x.id !== p.id)
        .sort((a, b) => Number(b.room === p.room) - Number(a.room === p.room))
        .slice(0, 4),
    )}</div></section>`,
  );

const inspiration = `<section><h1>ঘর সাজানোর ধারণা</h1><p>বিভিন্ন ঘরের ছবি থেকে নকশা বেছে নিন। ছবিগুলো Unsplash থেকে নেওয়া, ডিজাইনের অনুপ্রেরণার জন্য।</p><div class="inspiration">${spaces.map(([name, path, id, description], i) => `<article><a href="/room-${path}"><img loading="lazy" src="/${pieces[id].image}.webp" alt="${name}"><h3>${name}</h3></a><p>${description}</p><a href="/interior?item=${i}#brief">এই ঘরের পরিকল্পনা করুন →</a></article>`).join("")}</div></section>`;
await write(
  "sources",
  "ছবির উৎস",
  `<section><h1>ছবির উৎস</h1><a href="https://unsplash.com/license">Unsplash লাইসেন্স</a><ol>${pieces.map((p) => `<li><a href="${p.source}">${p.name} ↗</a></li>`).join("")}</ol></section>`,
);
for (const studio of [false, true]) {
  const title = studio ? "ইন্টেরিয়র ডিজাইন" : "নিজের মাপে আসবাব";
  const options = studio
    ? [...rooms, "পুরো বাসা", "অফিস"]
    : pieces.map((p) => p.name);
  await write(
    studio ? "interior" : "custom",
    title,
    `${studio ? inspiration : ""}<section class="request"><div><h2>${title}</h2><p>${studio ? "ঘরের মাপ, কী কাজে ব্যবহার করবেন আর কোথায় স্টোরেজ দরকার জানালে আমরা নকশা ও উপকরণ নিয়ে কথা বলতে পারব।" : "কোন আসবাবটি বানাতে চান বেছে নিন। সঠিক মাপ জানা না থাকলে আনুমানিক মাপ দিলেও চলবে।"}</p><figure><img id="sample" src="/${pieces[1].image}.webp" alt="নমুনা টিভি ইউনিট"><figcaption>ডিজাইনের অনুপ্রেরণা</figcaption></figure></div>
<form id="brief" data-covers="${JSON.stringify([...covers, 7, 37])}"><label>${studio ? "কোন জায়গার জন্য?" : "কী বানাতে চান?"}<select name="kind">${[...options, "অন্যান্য"].map((n) => `<option>${n}</option>`).join("")}</select></label>
<label>${studio ? "ঘরের মাপ" : "প্রস্থ × গভীরতা × উচ্চতা"}<input name="size" maxlength="65" placeholder="${studio ? "যেমন ১২ × ১৪ ফুট" : "যেমন ৬ × ২ × ৭ ফুট"}"></label>
<label>পছন্দের রং বা ফিনিশ<select name="finish"><option>আলোচনা করে ঠিক করব</option><option>ওয়ালনাট ও আইভরি</option><option>আইভরি ও ওয়ালনাট</option><option>ওক ও আইভরি</option><option>ওয়ালনাট</option><option>আইভরি একক</option><option>ম্যাট সাদা</option></select></label>

<label>পছন্দের ডিজাইনের লিংক<input type="url" name="link" pattern="https?://.+" placeholder="Pinterest বা অন্য কোনো ওয়েবসাইট" maxlength="450"></label>
<label>কীভাবে চান?<textarea name="details" maxlength="400" placeholder="${studio ? "ঘরের ব্যবহার, এলাকার নাম, কাজের সময়" : "তাক, ড্রয়ার বা দরজার ধরন"}"></textarea></label>
<details><summary>বার্তাটি দেখে নিন</summary><pre id="message"></pre></details><a class="button" id="send" href="https://wa.me/8801324679931">WhatsApp-এ কথা বলুন ↗</a><p>WhatsApp খুললে ছবি যোগ করে বার্তাটি পাঠান। <a href="tel:+8801324679931">০১৩২৪৬৭৯৯৩১</a></p></form></section>
<section><h2>${studio ? "ঘর সাজানোর নমুনা" : "আরও কিছু নকশা"}</h2><div class="rooms">${gallery}</div></section>`,
  );
}
await write(
  "404",
  "পাতা পাওয়া যায়নি",
  '<section><h1>পাতা পাওয়া যায়নি</h1><a href="/catalogue">সব আসবাব দেখুন →</a></section>',
);

await write("design", "নকশা", "<p>নকশা লোড হচ্ছে…</p>");
for (const file of ["admin.js", "sync.js", "live.js"])
  await copyFile("scripts/" + file, dir + "/" + file);
const markup = await readFile("scripts/admin.html", "utf8");
await writeFile(
  dir + "/admin.html",
  markup.replace(
    "<!-- DATA -->",
    `<script id="room-data" type="application/json">${JSON.stringify(rooms)}</script><script id="data" type="application/json">${JSON.stringify(pieces)}</script>`,
  ),
);
