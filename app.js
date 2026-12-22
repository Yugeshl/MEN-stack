import { validContact, savings } from "./offers.js";
import express from "express";

const catalog = [
  ["Grid notebook", "Paper", 249, "Coral · A5"],
  ["Studio pencil set", "Tools", 119, "Graphite · 3 pack"],
  ["Memo block", "Paper", 149, "Butter · 200 sheets"],
  ["Daily planner", "Paper", 349, "Indigo · Undated"],
  ["Washi tape", "Tools", 89, "Mint · 10 m"],
  ["Fine liner", "Tools", 99, "Carbon · 0.5 mm"],
  ["Canvas backpack", "Bags", 699, "Olive · 18 L"],
  ["Book tote", "Bags", 299, "Cotton · Natural"],
  ["Headphones", "Tech", 899, "Wireless · Black"],
  ["Desk mouse", "Tech", 449, "Wireless · USB"],
  ["Trail mix", "Snacks", 79, "Nuts & raisins · 50 g"],
  ["Choco cookies", "Snacks", 49, "6 pieces"],
  ["Cold coffee", "Drinks", 99, "Classic · 250 ml"],
  ["Orange juice", "Drinks", 65, "Fresh · 200 ml"],
  ["Watercolours", "Art", 199, "12 shades"],
  ["Brush set", "Art", 129, "Round · 5 pack"],
  ["Green peas", "Fresh", 47, "500 g"],
  ["Carrots", "Fresh", 40, "500 g"],
  ["Cauliflower", "Fresh", 36, "1 piece"],
  ["Mandarin oranges", "Fresh", 34, "550 g"],
  ["Green cabbage", "Fresh", 20, "1 piece"],
  ["Seedless grapes", "Fresh", 56, "200 g"],
  ["Baby spinach", "Fresh", 29, "1 bunch"],
  ["Pink guava", "Fresh", 45, "500 g"],
  ["Bananas", "Fresh", 49, "6 pieces"],
  ["Red apples", "Fresh", 99, "500 g"],
  ["Fresh milk", "Breakfast", 32, "500 ml"],
  ["Sandwich bread", "Breakfast", 42, "400 g"],
  ["Brown eggs", "Breakfast", 69, "6 pieces"],
  ["Salted butter", "Breakfast", 58, "100 g"],
  ["Plain yogurt", "Breakfast", 39, "200 g"],
  ["Chocolate brownie", "Snacks", 69, "80 g"],
  ["Strawberry ice cream", "Snacks", 89, "125 ml"],
  ["Blueberry muffin", "Snacks", 59, "1 piece"],
  ["Butter croissant", "Snacks", 79, "1 piece"],
  ["Potato chips", "Snacks", 30, "60 g"],
  ["Mint lime soda", "Drinks", 45, "250 ml"],
  ["Strawberry smoothie", "Drinks", 95, "300 ml"],
  ["Tender coconut", "Drinks", 65, "1 piece"],
  ["Mango juice", "Drinks", 55, "250 ml"],
  ["Ripe mango", "Fresh", 85, "500 g"],
  ["Tomatoes", "Fresh", 32, "500 g"],
  ["Potatoes", "Fresh", 39, "1 kg"],
  ["Onions", "Fresh", 45, "1 kg"],
  ["Broccoli", "Fresh", 59, "1 head"],
  ["Cucumber", "Fresh", 29, "500 g"],
  ["Strawberries", "Fresh", 135, "200 g"],
  ["Watermelon", "Fresh", 99, "1 piece"],
  ["Pineapple", "Fresh", 85, "1 piece"],
  ["Pears", "Fresh", 120, "500 g"],
  ["Kiwi", "Fresh", 89, "2 pieces"],
  ["Rolled oats", "Breakfast", 120, "500 g"],
  ["Cornflakes", "Breakfast", 145, "300 g"],
  ["Wild honey", "Breakfast", 189, "250 g"],
  ["Berry jam", "Breakfast", 105, "200 g"],
  ["Cheese slices", "Breakfast", 149, "10 slices"],
  ["Pretzels", "Snacks", 69, "75 g"],
  ["Salted popcorn", "Snacks", 49, "50 g"],
  ["Dark chocolate", "Snacks", 99, "80 g"],
  ["Pistachios", "Snacks", 199, "100 g"],
  ["Crackers", "Snacks", 39, "120 g"],
  ["Lemonade", "Drinks", 49, "250 ml"],
  ["Iced tea", "Drinks", 65, "300 ml"],
  ["Watermelon juice", "Drinks", 75, "250 ml"],
  ["Berry milkshake", "Drinks", 119, "300 ml"],
  ["Drinking water", "Drinks", 20, "1 L"],
  ["Blue spiral notebook", "Paper", 129, "A5"],
  ["Copy paper", "Paper", 245, "A4 · 250 sheets"],
  ["Sticky tabs", "Paper", 59, "100 tabs"],
  ["Rose diary", "Paper", 199, "A6"],
  ["Envelopes", "Paper", 45, "10 pack"],
  ["Scissors", "Tools", 89, "16 cm"],
  ["Steel ruler", "Tools", 49, "15 cm"],
  ["Stapler", "Tools", 125, "No. 10"],
  ["Erasers", "Tools", 25, "2 pack"],
  ["Highlighters", "Tools", 115, "3 colours"],
  ["Laptop bag", "Bags", 849, "15 inch"],
  ["Pencil pouch", "Bags", 99, "Canvas"],
  ["Duffel bag", "Bags", 749, "25 L"],
  ["Black backpack", "Bags", 899, "22 L"],
  ["Crossbody bag", "Bags", 549, "Tan · 3 L"],
  ["Compact keyboard", "Tech", 799, "Wireless"],
  ["Wireless earbuds", "Tech", 1199, "White"],
  ["USB cable", "Tech", 159, "USB-C · 1 m"],
  ["Phone stand", "Tech", 199, "Foldable"],
  ["Portable speaker", "Tech", 999, "Bluetooth"],
  ["Wax crayons", "Art", 69, "8 colours"],
  ["Colour pencils", "Art", 149, "12 shades"],
  ["Paint palette", "Art", 169, "10 shades"],
  ["Charcoal sticks", "Art", 89, "3 pack"],
  ["Sketch pad", "Art", 129, "A5 · 40 sheets"],
  ["Sample crackers", "₹1 Shop", 1, "Trial pack · 1 per order"],
  ["Mini pencil", "₹1 Shop", 1, "1 per order"],
  ["Sticky notes sample", "₹1 Shop", 1, "5 sheets · 1 per order"],
].map(([name, category, price, detail], i) => ({
  _id: String(i),
  name,
  category,
  price,
  detail,
}));

export async function createApp(db) {
  const products = db.collection("products");
  await products.bulkWrite(
    catalog.map((product) => ({
      updateOne: {
        filter: { _id: product._id },
        update: { $setOnInsert: product },
        upsert: true,
      },
    })),
  );
  const app = express();
  app.use(express.json({ limit: "8kb" }));
  app.get("/api/products", async (_, res) => {
    res.json(
      await products
        .find()
        .sort({ _id: 1 })
        .collation({ locale: "en", numericOrdering: true })
        .toArray(),
    );
  });
  app.use("/api/orders", (req, res, next) => {
    const guest = req.get("X-Guest");
    if (!/^[a-f0-9-]{36}$/.test(guest || ""))
      return res.status(400).json({ error: "Invalid guest session." });
    res.locals.guest = guest;
    res.set("Cache-Control", "no-store");
    next();
  });
  app.get("/api/orders", async (req, res) =>
    res.json(
      await db
        .collection("orders")
        .find({ guest: res.locals.guest }, { projection: { guest: 0 } })
        .sort({ createdAt: -1 })
        .toArray(),
    ),
  );
  app.post("/api/orders", async (req, res) => {
    const { contact, items, method, coupon = "" } = req.body ?? {};
    if (!validContact(contact) || !["cod", "card", "demo"].includes(method))
      return res
        .status(400)
        .json({ error: "Check delivery details and payment method." });
    if (
      !Array.isArray(items) ||
      !items.length ||
      items.length > catalog.length ||
      items.some(
        (i) =>
          typeof i?.id !== "string" ||
          !Number.isInteger(i.qty) ||
          i.qty < 1 ||
          i.qty > 9,
      )
    )
      return res.status(400).json({ error: "Choose 1–9 units per product." });

    const rows = await products
      .find({ _id: { $in: items.map((i) => i.id) } })
      .toArray();
    if (rows.length !== items.length)
      return res.status(400).json({ error: "Unknown or duplicate product." });
    const lines = rows.map((p) => ({
      ...p,
      qty: items.find((i) => i.id === p._id).qty,
    }));
    const subtotal = lines.reduce((sum, p) => sum + p.price * p.qty, 0);
    const discount = savings(coupon, subtotal, method);
    if (
      typeof coupon !== "string" ||
      (coupon && !discount) ||
      lines.some((p) => p.price === 1 && p.qty > 1)
    )
      return res
        .status(400)
        .json({ error: "Invalid coupon or ₹1 item quantity." });
    const total = subtotal - discount;
    const { insertedId } = await db.collection("orders").insertOne({
      contact,
      guest: res.locals.guest,
      coupon,
      discount,
      subtotal,
      lines,
      total,
      method,
      createdAt: new Date(),
    });
    res.status(201).json({ id: insertedId, total });
  });
  app.use(express.static("dist"));
  app.use((err, req, res, next) => {
    if (err.status === 400 || err.status === 413)
      return res.status(err.status).json({ error: "Invalid request body." });
    console.error(err.message);
    res.status(500).json({ error: "Store unavailable. Try again later." });
  });
  return app;
}
