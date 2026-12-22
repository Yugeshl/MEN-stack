import { MongoClient } from "mongodb";
import { createApp } from "./app.js";
const uri = process.env.MONGODB_URI;
const client = await new MongoClient(uri).connect();
const app = await createApp(client.db("deskdrop"));
const port = Number(process.env.PORT || 3127);
const server = app.listen(port, process.env.HOST || "127.0.0.1", () =>
  console.log("http://127.0.0.1:" + port),
);
async function stop() {
  server.close(async () => {
    await client.close();
  });
}
process.once("SIGINT", stop);
process.once("SIGTERM", stop);
