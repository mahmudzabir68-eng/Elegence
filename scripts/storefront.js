import { photo, link as designLink, escapeText as esc } from "./live.js";
const pieces =
  window.livePieces || JSON.parse(document.getElementById("data").textContent);
const results = document.querySelector("#results");
if (results) {
  const query = new URLSearchParams(location.search).get("q")?.trim() || "";
  document.querySelector("[name=q]").value = query;
  const all = Array.from(results.children);
  const material = document.querySelector("#material");
  function update() {
    const terms = query
      .toLowerCase()
      .split(/\s+/)
      .map((word) => word.replace(/s$/, ""));
    const visible = all.filter(
      (card) =>
        terms.every((term) =>
          card.dataset.name
            .toLowerCase()
            .normalize()
            .includes(term.normalize()),
        ) &&
        card.dataset.material.normalize().includes(material.value.normalize()),
    );
    results.replaceChildren(...visible);
    document.querySelector("#empty").hidden = Boolean(visible.length);
    document.querySelector("#count").textContent =
      visible.length.toLocaleString("bn-BD") +
      "টি নমুনা" +
      (query ? " · " + query : "");
    refresh();
  }
  material.addEventListener("change", update);
  window.addEventListener("pageshow", update);
}
const labels = { save: "পছন্দ", compare: "তুলনা", bag: "ব্যাগ" };
const whatsapp = (text) =>
  "https://wa.me/8801324679931?text=" + encodeURIComponent(text);
const panel = document.querySelector("dialog");
const contents = document.getElementById("contents");
const storageKey = "elegence-photo-bn-v2";
let active = "";
let state = { save: {}, compare: {}, bag: {} };
function restore() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    if (stored)
      for (const group of Object.keys(labels)) {
        state[group] = {};
        Object.values(pieces).forEach((p) => {
          const i = p.id;
          const q = stored[group]?.[i];
          if (Number.isInteger(q) && q > 0)
            state[group][i] = Math.min(q, group === "bag" ? p.stock : 1);
        });
      }
  } catch {}
  refresh();
}
function refresh() {
  for (const [group, label] of Object.entries(labels)) {
    const count = Object.values(state[group]).reduce((a, b) => a + b, 0);
    document.querySelector('[data-open="' + group + '"]').textContent =
      label + (count ? " (" + count.toLocaleString("bn-BD") + ")" : "");
  }
  for (const group of ["save", "compare"]) {
    document.querySelectorAll("[data-" + group + "]").forEach((button) => {
      const pressed = Boolean(state[group][button.dataset[group]]);
      button.setAttribute("aria-pressed", String(pressed));
      button.textContent =
        group === "save"
          ? pressed
            ? "পছন্দ"
            : "রাখুন"
          : pressed
            ? "তুলনায় আছে"
            : "তুলনা";
    });
  }
  if (active) renderPanel();
}
function renderPanel() {
  const ids = Object.keys(state[active]).filter((id) => pieces[id]);
  document.getElementById("panel-title").textContent = labels[active];
  if (!ids.length) {
    contents.innerHTML =
      "<p>" +
      {
        save: "পছন্দের আসবাবের নিচে “রাখুন” চাপুন।",
        bag: "ব্যাগ খালি।",
        compare: "দুই বা তিনটি আসবাবের নকশা ও ফিনিশ পাশাপাশি দেখুন।",
      }[active] +
      '</p><a href="/catalogue">সব আসবাব →</a>';
    return;
  }
  const row = (id) => {
    const p = pieces[id],
      qty = state[active][id];
    return `<div class="entry"><a href="${designLink(id)}"><img src="${esc(photo(p))}" alt="">${esc(p.name)}</a><div>${esc(p.material)}</div>
 ${active === "bag" ? `<div class="quantity"><button data-dec="${id}" aria-label="পরিমাণ কমান" ${qty === 1 ? "disabled" : ""}>−</button>${qty.toLocaleString("bn-BD")}<button data-inc="${id}" aria-label="পরিমাণ বাড়ান" ${qty >= p.stock ? "disabled" : ""}>+</button></div>` : ""}
 <button data-remove="${id}">বাদ দিন</button></div>`;
  };
  contents.innerHTML =
    (active === "compare" ? "<p>পছন্দের নকশা ও সম্ভাব্য ফিনিশ</p>" : "") +
    '<div class="entries ' +
    active +
    '">' +
    ids.map(row).join("") +
    "</div>";
  if (active === "bag") {
    const link = document.createElement("a");
    link.className = "button";
    link.textContent = "WhatsApp-এ যোগাযোগ করুন ↗";
    link.href = whatsapp(
      "Elegence, এই আসবাবগুলোর বিষয়ে কথা বলতে চাই।\n" +
        ids
          .map(
            (i) =>
              pieces[i].name +
              " × " +
              state.bag[i].toLocaleString("bn-BD") +
              " " +
              location.origin +
              designLink(i),
          )
          .join("\n"),
    );
    contents.append(link);
  }
}
function openPanel(group) {
  active = group;
  renderPanel();
  panel.showModal();
}
document.getElementById("close").onclick = () => panel.close();
panel.onclose = () => {
  active = "";
};
document.addEventListener("click", (e) => {
  const button = e.target.closest("button");
  if (!button) return;
  const d = button.dataset;
  if (d.open) return openPanel(d.open);
  if (d.save !== undefined || d.compare !== undefined) {
    const group = d.save !== undefined ? "save" : "compare",
      id = d[group];
    if (state[group][id]) delete state[group][id];
    else if (group === "compare" && Object.keys(state.compare).length >= 3)
      return openPanel("compare");
    else state[group][id] = 1;
  } else if (
    d.add !== undefined ||
    d.inc !== undefined ||
    d.dec !== undefined
  ) {
    const id = d.add ?? d.inc ?? d.dec;
    state.bag[id] = Math.min(
      pieces[id].stock,
      Math.max(1, (state.bag[id] || 0) + (d.dec === undefined ? 1 : -1)),
    );
  } else if (d.remove !== undefined) delete state[active][d.remove];
  else return;
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    document.querySelector("#notice").textContent =
      "এই ব্রাউজারে পছন্দের তালিকা সংরক্ষণ করা যাচ্ছে না।";
  }
  refresh();
  if (d.add !== undefined) openPanel("bag");
  if (d.inc !== undefined || d.dec !== undefined)
    contents
      .querySelector(
        "[data-" +
          (d.inc !== undefined ? "inc" : "dec") +
          '="' +
          (d.inc ?? d.dec) +
          '"]',
      )
      ?.focus();
});
document.querySelectorAll(".choices a,nav a").forEach((link) => {
  if (link.pathname === location.pathname)
    link.setAttribute("aria-current", "page");
});
restore();
window.addEventListener("pageshow", restore);
window.addEventListener("storage", restore);
const brief = document.querySelector("#brief");
if (brief) {
  const studio = location.pathname.startsWith("/interior");
  const { kind, finish } = brief.elements;
  const palette = new Map([
    ["ওয়ালনাট", "#744930"],
    ["ওক", "#c79c69"],
    ["আইভরি", "#eee2c9"],
    ["আইভরি একক", "#eee2c9"],
    ["ম্যাট সাদা", "#fcfbf6"],
  ]);
  const samples = document.createElement("div");
  samples.className = "finishes";
  samples.setAttribute("role", "group");
  samples.setAttribute("aria-label", "ফিনিশের নমুনা");
  finish.closest("label").after(samples);
  for (const option of [...finish.options].slice(1)) {
    const button = document.createElement("button");
    button.type = "button";
    button.value = option.value;
    const chip = document.createElement("span");
    chip.setAttribute("aria-hidden", "true");
    for (const color of option.value.split(" ও ")) {
      const strip = document.createElement("i");
      strip.style.backgroundColor = palette.get(color);
      chip.append(strip);
    }
    button.append(chip, option.value);
    button.onclick = () => {
      finish.value = option.value;
      updateBrief();
    };
    samples.append(button);
  }
  const hint = document.createElement("small");
  hint.textContent = "স্ক্রিনে রং কিছুটা ভিন্ন দেখাতে পারে।";
  samples.after(hint);
  const item = new URLSearchParams(location.search).get("item");
  function choose() {
    const i =
      !studio && window.livePieces
        ? kind.selectedOptions[0]?.dataset.id
        : kind.selectedIndex;
    const piece = pieces[studio ? JSON.parse(brief.dataset.covers)[i] : i];
    const image = document.getElementById("sample");
    image.closest("figure").hidden = !piece;
    if (piece) {
      image.src = photo(piece);
      image.alt = piece.name;
    }
    if (
      !studio &&
      piece?.material &&
      !Array.from(finish.options).some((o) => o.value === piece.material)
    )
      finish.add(new Option(piece.material));
    if (!studio)
      finish.value =
        (piece?.material === "আইভরি" ? "আইভরি একক" : piece?.material) ||
        "আলোচনা করে ঠিক করব";
    updateBrief();
  }
  function updateBrief() {
    for (const button of samples.children)
      button.setAttribute(
        "aria-pressed",
        String(button.value === finish.value),
      );
    const values = Object.fromEntries(new FormData(brief));
    const lines = [
      studio
        ? "Elegence, ইন্টেরিয়র ডিজাইনের বিষয়ে কথা বলতে চাই।"
        : "Elegence, কাস্টম আসবাবের বিষয়ে কথা বলতে চাই।",
      values.kind,
    ];
    const reference = studio
      ? new URLSearchParams(location.search).get("project")
      : window.livePieces
        ? kind.selectedOptions[0]?.dataset.id
        : kind.selectedIndex;
    if (/^\d+$/.test(reference) && pieces[reference])
      lines.push(location.origin + designLink(reference));
    for (const [key, label] of Object.entries({
      size: "মাপ",
      finish: "ফিনিশ",

      link: "পছন্দের ডিজাইন",
      details: "বিস্তারিত",
    }))
      if (values[key]?.trim()) lines.push(label + " — " + values[key].trim());
    const text = lines.join("\n");
    document.querySelector("#message").textContent = text;
    document.querySelector("#send").href = whatsapp(text);
  }
  if (!studio && item && /^\d+$/.test(item) && pieces[item])
    kind.selectedIndex = window.livePieces
      ? Math.max(
          0,
          Array.from(kind.options).findIndex((o) => o.dataset.id === item),
        )
      : Number(item);
  if (studio && /^\d+$/.test(item) && Number(item) < kind.options.length)
    kind.selectedIndex = Number(item);
  choose();
  kind.addEventListener("change", choose);
  brief.addEventListener("input", updateBrief);
  brief.addEventListener("submit", (e) => e.preventDefault());
  document.querySelector("#send").onclick = (e) => {
    if (!brief.reportValidity()) e.preventDefault();
    else updateBrief();
  };
}

if (results)
  document.querySelector("#material").dispatchEvent(new Event("change"));
