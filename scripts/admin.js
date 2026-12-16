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
async function refresh() {
  items = await records();
  list();
}
async function edit(id) {
  try {
    const current = await readVersion(id);
    if (current.data?.deleted || (!items[id] && current.data))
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
    $("edit").showModal();
  } catch {
    status("সম্পাদনার জন্য ডেটা পাওয়া যায়নি। আবার চেষ্টা করুন।");
  }
}
$("filter").oninput = list;
$("inventory").onclick = (e) => {
  if (e.target.dataset.edit) edit(Number(e.target.dataset.edit));
};
$("add").onclick = () => edit(Date.now());
$("cancel").onclick = () => $("edit").close();
fields.image.onchange = async () => {
  const file = fields.image.files[0];
  if (!file) return;
  try {
    const image = await compress(file);
    if (file === fields.image.files[0]) {
      $("preview").src = image;
      $("preview").hidden = false;
    }
  } catch (err) {
    $("feedback").textContent = err.message;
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
    tag = version;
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
    await saveRecord(user, id, tag, data);
    $("edit").close();
    status(remove ? "মুছে ফেলা হয়েছে।" : "প্রকাশিত হয়েছে।");
    await refresh();
  } catch (err) {
    if ($("edit").open) $("feedback").textContent = err.message;
    else status("তালিকা রিলোড করুন।");
  } finally {
    fields.controls.disabled = false;
    $("edit").oncancel = null;
  }
};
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
      status("লগইন হয়নি। " + e.code);
    }
  };
  $("logout").onclick = () => auth.signOut(session);
  auth.onAuthStateChanged(session, async (current) => {
    user = current;
    $("login").hidden = !!user;
    $("logout").hidden = !user;
    $("manage").hidden = true;
    $("edit").close();
    if (!user) return status("মালিকের Google অ্যাকাউন্ট দিয়ে প্রবেশ করুন।");
    if (!user.emailVerified || user.email !== "islamzunaed120@gmail.com")
      return status("এই অ্যাকাউন্টের অনুমতি নেই।");
    try {
      await refresh();
      $("manage").hidden = false;
      status("আপনার পণ্য ও প্রকল্প");
    } catch {
      status("ডেটাবেস সংযোগ পাওয়া যায়নি।");
    }
  });
}
start().catch(() => status("Firebase সংযোগ চালু হয়নি।"));
