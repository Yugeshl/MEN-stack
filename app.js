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
  app.post("/api/orders", async (req, res) => {
    const { name, items, method = "pickup" } = req.body ?? {};
    if (!["pickup", "demo"].includes(method))
      return res.status(400).json({ error: "Invalid payment option." });
    if (
      typeof name !== "string" ||
      name.trim().length < 2 ||
      name.trim().length > 50
    )
      return res
        .status(400)
        .json({ error: "Enter a pickup name of 2–50 characters." });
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
    const total = lines.reduce((sum, p) => sum + p.price * p.qty, 0);
    const { insertedId } = await db.collection("orders").insertOne({
      name: name.trim(),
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
