import test from "node:test";
import assert from "node:assert/strict";
import { MongoClient } from "mongodb";

import { createApp } from "./app.js";

test("Store API", async (t) => {
  const database = "test_" + crypto.randomUUID();
  const client = new MongoClient(process.env.MONGODB_URI);
  const db = client.db(database);
  const app = await createApp(db);
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(async () => {
    server.close();
    await client.db(database).dropDatabase();
    await client.close();
  });
  const url = "http://127.0.0.1:" + server.address().port + "/api/";
  const guest = crypto.randomUUID();
  const post = (items, name = "Test", coupon = "", method = "demo") =>
    fetch(url + "orders", {
      method: "POST",
      headers: { "X-Guest": guest, "Content-Type": "application/json" },
      body: JSON.stringify({
        items,
        contact: {
          name,
          phone: "9000000000",
          email: "test@example.com",
          city: "Chennai",
          address: "Test street",
          pin: "600001",
        },
        coupon,
        method,
        total: 1,
      }),
    });
  await t.test("seeding is repeatable", async () => {
    await createApp(db);
    const products = await (await fetch(url + "products")).json();
    assert.equal(products.length, 94);
  });
  const item = { id: "0", qty: 2, price: 1 };
  await t.test("invalid orders never reach MongoDB", async () => {
    for (const items of [
      [],
      [item, item],
      [null],
      [{ id: "fake", qty: 1 }],
      ...[0, 10, 1.5, "1"].map((qty) => [{ ...item, qty }]),
    ])
      assert.equal((await post(items)).status, 400);
    assert.equal((await post([item], "   ")).status, 400);
    assert.equal(await db.collection("orders").countDocuments(), 0);
  });
  await t.test("database prices override submitted prices", async () => {
    const res = await post([item, { id: "1", qty: 1 }]);
    assert.equal(res.status, 201);
    const order = await res.json();
    const saved = await db.collection("orders").findOne();
    assert.equal(order.id, saved._id.toString());
    assert.equal(saved.total, 617);
    assert.equal(order.total, 617);
    assert.equal((await post([item], "Demo", "SAVE30")).status, 400);
    assert.equal((await post([{ id: "91", qty: 2 }])).status, 400);
    assert.equal(
      (await post([{ ...item, qty: 3 }], "Demo", "CARD50", "cod")).status,
      400,
    );
    assert.equal(
      (
        await (
          await post([{ ...item, qty: 3 }], "Demo", "CARD50", "card")
        ).json()
      ).total,
      697,
    );
    const history = async (id) =>
      (await fetch(url + "orders", { headers: { "X-Guest": id } })).json();
    assert.equal((await history(guest)).length, 2);
    assert.equal((await history(crypto.randomUUID())).length, 0);
  });
});
