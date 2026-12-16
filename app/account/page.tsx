import Link from "next/link";
import { current, catalog } from "../db";
import Account from "./account";
export default async function Page() {
  const user = await current();
  const items =
    user && ["owner", "manager"].includes(user.role) ? await catalog() : [];
  return (
    <main className="wrap inner">
      <Link className="back" href="/">
        ← Elegence
      </Link>
      <small>Local preview · Use fictional details</small>
      <Account user={user} items={items} />
    </main>
  );
}
