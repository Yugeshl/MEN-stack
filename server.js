import { mkdir } from "node:fs/promises";
import { MongoClient } from "mongodb";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import { createApp } from "./app.js";

let uri = process.env.MONGODB_URI;
let local;
if (!uri) {
  await mkdir(".data", { recursive: true });
  local = await MongoMemoryServer.create({
    instance: { dbPath: ".data", storageEngine: "wiredTiger" },
  });
  uri = local.getUri();
}
const client = await new MongoClient(uri).connect();
const app = await createApp(client.db("deskdrop"));
const port = Number(process.env.PORT || 3127);
const server = app.listen(port, "127.0.0.1", () =>
  console.log("http://127.0.0.1:" + port),
);
async function stop() {
  server.close(async () => {
    await client.close();
    await local?.stop({ doCleanup: false });
  });
}
process.once("SIGINT", stop);
process.once("SIGTERM", stop);
