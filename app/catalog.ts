export const rooms = ["Living Room", "Bedroom", "Dining Room", "Home Office"];
export const pieces = [
  {
    name: "Nira Sofa",
    room: 0,
    price: 68500,
    size: "220 × 92 × 78",
    material: "Ivory linen",
    image: "piece0",
    stock: 4,
  },
  {
    name: "Ora Coffee Table",
    room: 0,
    price: 24500,
    size: "95 × 95 × 38",
    material: "Walnut",
    image: "piece1",
    stock: 6,
  },
  {
    name: "Aro Lounge Chair",
    room: 0,
    price: 29800,
    size: "74 × 80 × 82",
    material: "Walnut & linen",
    image: "piece2",
    stock: 3,
  },
  {
    name: "Nira Sofa",
    room: 0,
    price: 72000,
    size: "220 × 92 × 78",
    material: "Olive linen",
    image: "piece3",
    stock: 2,
  },
  {
    name: "Sora Platform Bed",
    room: 1,
    price: 82500,
    size: "185 × 215 × 96",
    material: "Walnut & linen",
    image: "room1",
    stock: 3,
  },
  {
    name: "Ira Dining Table",
    room: 2,
    price: 54900,
    size: "180 × 100 × 75",
    material: "Walnut",
    image: "room2",
    stock: 4,
  },
  {
    name: "Linea Writing Desk",
    room: 3,
    price: 36500,
    size: "150 × 65 × 75",
    material: "Walnut",
    image: "room3",
    stock: 2,
  },
];
export const ids = [0, 1, 2, 4, 5, 6];
export const money = (n: number) => "৳" + n.toLocaleString("en-IN");
export const slug = (n: number) => pieces[n].image;
export const areas = {
  Dhaka: ["Dhanmondi", "Gulshan", "Mirpur", "Uttara"],
  Chattogram: ["Khulshi", "Agrabad"],
};

export const roomKeys = rooms.map((r) => r.toLowerCase().replaceAll(" ", "-"));
