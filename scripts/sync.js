import {
  records,
  rooms,
  base,
  photo,
  escapeText as esc,
  link,
} from "./live.js";
const main = document.querySelector("main");
const catalogue = document.querySelector("#results");
const page = location.pathname;
const roomPaths = JSON.parse(document.querySelector("#paths").textContent);
const currentRoom = roomPaths.findIndex((path) => "/room-" + path === page);
const card = (p) =>
  `<article data-name="${esc([p.name, p.material, p.terms, rooms[p.room], "বোর্ড"].join(" "))}" data-material="${esc(p.material)}"><a href="${link(p.id)}"><img loading="lazy" src="${esc(photo(p))}" alt="${esc(p.name)}"><h3>${esc(p.name)}</h3></a><p>${esc(p.material)}</p><div class="actions"><button data-save="${p.id}">রাখুন</button><button data-compare="${p.id}">তুলনা</button></div></article>`;
async function sync() {
  const items = await records();
  const all = Object.values(items).sort((a, b) =>
    a.id < base.length && b.id < base.length ? a.id - b.id : b.id - a.id,
  );
  const products = all.filter((p) => p.type === "product");
  const projects = all.filter((p) => p.type === "interior");
  const grid = (list) => list.map(card).join("");
  if (catalogue) {
    catalogue.innerHTML = grid(
      products.filter((p) => currentRoom < 0 || p.room === currentRoom),
    );
    const filter = document.querySelector("#material");
    for (const name of new Set(products.map((p) => p.material)))
      if (!Array.from(filter.options).some((o) => o.value === name))
        filter.add(new Option(name));
  }
  if (page === "/")
    document.querySelector("#pieces .grid").innerHTML = grid(
      products.slice(0, 12),
    );
  if ((page === "/" || page === "/interior") && projects.length)
    main.insertAdjacentHTML(
      page === "/" ? "beforeend" : "afterbegin",
      `<section><h2>আমাদের ইন্টেরিয়র প্রকল্প</h2><div class="grid">${grid(projects)}</div></section>`,
    );
  const id =
    page === "/design"
      ? new URLSearchParams(location.search).get("id")
      : page.match(/^\/furniture-(\d+)$/)?.[1];
  if (id !== undefined) {
    const p = /^\d+$/.test(id) ? items[id] : null;
    if (!p) {
      main.innerHTML =
        '<section>এই নকশাটি এখন আর পাওয়া যাচ্ছে না। <a href="/catalogue">সব আসবাব</a></section>';
    } else {
      document.title = p.name + " · Elegence";
      const interior = p.type === "interior";
      main.innerHTML = `<section><a href="${interior ? "/interior" : "/room-" + roomPaths[p.room]}">← ${interior ? "ইন্টেরিয়র" : rooms[p.room]}</a><div class="detail"><img src="${esc(photo(p))}" alt="${esc(p.name)}"><div><small>${p.photo ? "Elegence" : "ডিজাইনের অনুপ্রেরণা"}</small><h1>${esc(p.name)}</h1><p>${esc(p.material)}</p><p>${esc(p.description || "")}</p><a class="button" href="${interior ? "/interior?item=" + p.room + "&project=" + p.id + "#brief" : "/custom?item=" + p.id}">নিজের মাপ ও রং দিন →</a><div class="purchase"><button data-add="${p.id}">ব্যাগে রাখুন</button><button data-save="${p.id}">রাখুন</button><button data-compare="${p.id}">তুলনা</button></div><button id="zoom">বড় ছবি দেখুন ↗</button></div></div></section><section><h2>আরও নকশা</h2><div class="grid">${grid(all.filter((x) => x.id !== p.id && x.type === p.type).slice(0, 4))}</div></section>`;
      document.querySelector("#zoom").onclick = () => {
        const dialog = document.querySelector("dialog");
        document.querySelector("#panel-title").textContent = p.name;
        document.querySelector("#contents").innerHTML =
          `<img style="width:100%" src="${esc(photo(p))}" alt="">`;
        dialog.showModal();
      };
    }
  }
  const select = document.querySelector("[name=kind]");
  if (page === "/custom" && select) {
    select.replaceChildren(
      ...products.map((p) => {
        const option = new Option(p.name);
        option.dataset.id = p.id;
        return option;
      }),
      new Option("অন্যান্য"),
    );
  }
  for (const img of document.querySelectorAll("main img")) {
    const seed = base.find(
      (p) => img.getAttribute("src") === "/" + p.image + ".webp",
    );
    if (!seed) continue;
    const replacement =
      items[seed.id] ||
      products.find((p) => p.room === seed.room) ||
      products[0];
    if (replacement) img.src = photo(replacement);
    else img.hidden = true;
  }
  return items;
}
try {
  window.livePieces = await sync();
} catch {
  document.getElementById("notice").textContent =
    "সর্বশেষ নকশা লোড হয়নি। পেজটি আবার খুলুন।";
}
await import("./catalogue.js");
document.documentElement.dataset.ready="true";

