import {
  rooms,
  records,
  photo,
  escapeText as esc,
  compress,
  readVersion,
  saveRecord,
  base,
} from "./live.js";
const $ = (id) => document.getElementById(id);
const status = (message) => ($("status").textContent = message);
let user,
  items = {},
  editId,
  version,
  original;
const form = $("editor");
const fields = form.elements;
let queue = [];
let position = 0;
let opening = false;
const submit = form.querySelector("button.button");
rooms.forEach((room) => fields.room.add(new Option(room)));
function list() {
  const visible = Object.values(items)
    .reverse()
    .filter((p) => p.name.includes($("filter").value.trim()));
  $("inventory").innerHTML =
    visible
      .map(
        (p) =>
          `<article><img loading="lazy" src="${esc(photo(p))}" alt=""><h3>${esc(p.name)}</h3><p>${p.type === "interior" ? "ইন্টেরিয়র" : "আসবাব"} · ${rooms[p.room]}</p><button data-edit="${p.id}">সম্পাদনা</button></article>`,
      )
      .join("") || "কোনো নকশা পাওয়া যায়নি।";
}
async function edit(id, file) {
  if (opening || !user) return;
  opening = true;
  const owner = user;
  try {
    const current = await readVersion(id);
    if (user !== owner) return;
    if (
      current.data?.deleted ||
      (!items[id] && current.data) ||
      (!current.data && items[id] && !base[id])
    )
      throw Error("তথ্য বদলেছে। আবার লোড করুন।");
    editId = id;
    version = current.tag;
    original = { ...items[id], ...current.data };
    form.reset();
    fields.title.value = original.name || "";
    fields.type.value = original.type || "product";
    fields.room.selectedIndex = original.room ?? 0;
    fields.finish.value = original.material || "";
    fields.description.value = original.description || "";
    $("delete").hidden = !original.name;
    $("preview").hidden = !original.name;
    if (original.name) $("preview").src = photo(original);
    $("feedback").textContent = "";
    $("progress").hidden = $("skip").hidden = !file;
    $("cancel").textContent = file ? "বাকি ছবিগুলো বাদ দিন" : "ফিরে যান";
    submit.textContent =
      file && position + 1 < queue.length
        ? "প্রকাশ করে পরের ছবি দেখুন"
        : "প্রকাশ করুন";
    if (file) {
      $("progress").textContent =
        `ছবি ${position + 1} / ${queue.length} · ${file.name}`;
      fields.title.value = file.name
        .replace(/\.[^.]+$/, "")
        .replace(/[-_]+/g, " ")
        .slice(0, 90);
      const transfer = new DataTransfer();
      transfer.items.add(file);
      fields.image.files = transfer.files;
      fields.image.onchange();
    }
    if (!$("edit").open) $("edit").showModal();
    $("edit").scrollTop = 0;
    fields.title.focus();
  } catch {
    queue = [];
    $("edit").close();
    status("তথ্য লোড হয়নি। বাকি ছবি আবার বাছুন অথবা পেজ রিলোড করুন।");
  } finally {
    opening = false;
  }
}
$("batch").onchange = () => {
  if (opening) return;
  queue = Array.from($("batch").files);
  $("batch").value = "";
  position = 0;
  if (queue.length) edit(Date.now(), queue[0]);
};
$("edit").onclose = () => {
  queue = [];
};
async function advance() {
  position++;
  if (position < queue.length) {
    $("edit").oncancel = (event) => event.preventDefault();
    fields.controls.disabled = true;
    await edit(Math.max(Date.now(), editId + 1), queue[position]);
    fields.controls.disabled = false;
    $("edit").oncancel = null;
  } else {
    $("edit").close();
  }
}
$("skip").onclick = advance;
$("filter").oninput = list;
$("inventory").onclick = (e) => {
  if (e.target.dataset.edit) edit(Number(e.target.dataset.edit));
};
$("add").onclick = () => edit(Date.now());
$("cancel").onclick = () => $("edit").close();
fields.image.onchange = async () => {
  const file = fields.image.files[0];
  $("feedback").textContent = "";
  $("preview").hidden = !original.name;
  if (original.name) $("preview").src = photo(original);
  if (!file) return;
  try {
    const image = await compress(file);
    if (file === fields.image.files[0]) {
      $("preview").src = image;
      $("preview").hidden = false;
    }
  } catch (err) {
    if (file === fields.image.files[0]) $("feedback").textContent = err.message;
  }
};
form.onsubmit = async (e) => {
  e.preventDefault();
  const remove = e.submitter === $("delete");
  if (
    remove &&
    !confirm("“" + original.name + "” সকলের ক্যাটালগ থেকে মুছে ফেলবেন?")
  )
    return;
  const id = editId,
    tag = version,
    owner = user;
  $("edit").oncancel = (e) => e.preventDefault();
  fields.controls.disabled = true;
  try {
    let data = null;
    if (remove) {
      if (base[id]) data = { deleted: true };
    } else {
      const file = fields.image.files[0];
      const image = file ? await compress(file) : original.photo;
      if (!image && !base[id]) throw Error("একটি ছবি বাছুন।");
      data = {
        name: fields.title.value.trim(),
        material: fields.finish.value.trim() || "পছন্দ অনুযায়ী",
        type: fields.type.value,
        room: fields.room.selectedIndex,
        description: fields.description.value.trim(),
      };
      if (!data.name) throw Error("নাম লিখুন।");
      if (image) data.photo = image;
    }
    if (owner !== user) throw Error("আবার লগইন করুন।");
    await saveRecord(owner, id, tag, data);
    if (owner !== user) return;
    if (remove) delete items[id];
    else items[id] = { ...base[id], ...data, id };
    list();
    status(remove ? "মুছে ফেলা হয়েছে।" : "প্রকাশিত হয়েছে।");
    await advance();
  } catch (err) {
    if ($("edit").open) $("feedback").textContent = err.message;
  } finally {
    fields.controls.disabled = false;
    $("edit").oncancel = null;
  }
};
$("retry").onclick = () => location.reload();
async function start() {
  const sdk = "https://www.gstatic.com/firebasejs/11.10.0/";
  const [{ initializeApp }, auth, config] = await Promise.all([
    import(sdk + "firebase-app.js"),
    import(sdk + "firebase-auth.js"),
    fetch("/__/firebase/init.json").then((r) => r.json()),
  ]);
  const session = auth.getAuth(initializeApp(config));
  await auth.setPersistence(session, auth.browserSessionPersistence);
  $("login").onclick = async () => {
    const provider = new auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    try {
      await auth.signInWithPopup(session, provider);
    } catch (e) {
      const messages = {
        "auth/popup-blocked": "ব্রাউজারে পপ-আপ চালু করে আবার লগইন করুন।",
        "auth/popup-closed-by-user":
          "লগইন শেষ হয়নি। আবার Google অ্যাকাউন্ট বাছুন।",
        "auth/unauthorized-domain":
          "Firebase Authentication-এ এই ডোমেইনের অনুমতি দিন।",
        "auth/operation-not-allowed":
          "Firebase Authentication-এ Google লগইন চালু করুন।",
      };
      status(
        messages[e.code] || "লগইন হয়নি। আবার চেষ্টা করুন। " + (e.code || ""),
      );
    }
  };
  $("logout").onclick = () => auth.signOut(session);
  auth.onAuthStateChanged(session, async (current) => {
    user = current;
    items = {};
    $("inventory").replaceChildren();
    $("retry").hidden = true;
    $("login").hidden = !!user;
    $("logout").hidden = !user;
    $("manage").hidden = true;
    $("edit").close();
    if (!user) return status("মালিকের Google অ্যাকাউন্ট দিয়ে প্রবেশ করুন।");
    if (!user.emailVerified || user.email !== "islamzunaed120@gmail.com")
      return status(
        "এই অ্যাকাউন্টের অনুমতি নেই। লগআউট করে মালিকের Google অ্যাকাউন্ট বাছুন।",
      );
    try {
      const loaded = await records();
      if (user !== current) return;
      items = loaded;
      list();
      $("manage").hidden = false;
      status("আপনার পণ্য ও প্রকল্প");
    } catch {
      if (user !== current) return;
      $("retry").hidden = false;
      status("ডেটাবেস সংযোগ পাওয়া যায়নি।");
    }
  });
}
start().catch(() => {
  $("retry").hidden = false;
  status("Firebase সংযোগ চালু হয়নি। ইন্টারনেট সংযোগ যাচাই করুন।");
});
