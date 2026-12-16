import { notFound } from "next/navigation";
import Store from "../store";
import { catalog } from "../db";
import { rooms, roomKeys } from "../catalog";
export default async function Page({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const { path = [] } = await params;
  const [view = "home", key] = path;
  const pieces = await catalog();
  const id =
    pieces.find(
      (p) =>
        (p.id < 10
          ? ["piece0", "piece1", "piece2", "piece3", "room1", "room2", "room3"][
              p.id
            ]
          : "item-" + p.id) === key,
    )?.id ?? -1;
  if (
    path.length > 2 ||
    !(view === "product"
      ? id >= 0
      : view === "shop"
        ? !key || roomKeys.includes(key)
        : ["home", "saved", "bag", "checkout"].includes(view) && !key)
  )
    notFound();
  return (
    <Store
      key={path.join("/")}
      pieces={pieces}
      view={view}
      id={id}
      room={rooms[roomKeys.indexOf(key)]}
    />
  );
}
