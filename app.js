import express from "express";

const catalog = [
  ["Grid notebook", "Paper", 249, "Coral · A5"],
  ["Studio pencil set", "Tools", 119, "Graphite · 3 pack"],
  ["Memo block", "Paper", 149, "Butter · 200 sheets"],
  ["Daily planner", "Paper", 349, "Indigo · Undated"],
  ["Washi tape", "Tools", 89, "Mint · 10 m"],
  ["Fine liner", "Tools", 99, "Carbon · 0.5 mm"],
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
    res.json(await products.find().sort({ _id: 1 }).toArray());
  });
  app.post("/api/orders", async (req, res) => {
    const { name, items } = req.body ?? {};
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
