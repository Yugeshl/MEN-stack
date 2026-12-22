import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Layers,
  MapPin,
  Plus,
  Minus,
  ShoppingBag,
  CheckCircle,
} from "lucide-react";
import "./style.css";

async function request(url, options) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

function Store() {
  const [products, setProducts] = useState(null);
  const [filter, setFilter] = useState("All");
  const [cart, setCart] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState(null);
  useEffect(() => {
    request("/api/products")
      .then(setProducts)
      .catch(() => setError("Cannot load products. Refresh to retry."));
  }, []);
  if (!products) return <main>{error || "Loading store…"}</main>;
  const lines = products.filter((p) => cart[p._id]);
  const total = lines.reduce((sum, p) => sum + p.price * cart[p._id], 0);
  function change(id, delta) {
    setReceipt(null);
    setError("");
    setCart((old) => ({ ...old, [id]: (old[id] || 0) + delta }));
  }
  async function checkout(event) {
    event.preventDefault();
    const name = event.currentTarget.elements.pickup.value.trim();
    if (name.length < 2) return setError("Enter at least two characters.");
    setBusy(true);
    setError("");
    try {
      const items = lines.map((p) => ({ id: p._id, qty: cart[p._id] }));
      const order = await request("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, items }),
      });
      setReceipt(order);
      setCart({});
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <header>
        <strong>
          <Layers color="#eb552f" size={30} />
          DeskDrop
        </strong>
        <span>
          <MapPin size={17} /> Campus store
        </span>
      </header>
      <main>
        <section>
          <small>THE STATIONERY SHOP</small>
          <h1>
            Desk essentials<span>.</span>
          </h1>
          <nav>
            {["All", "Paper", "Tools"].map((f) => (
              <button
                key={f}
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </nav>
          <div className="grid">
            {products
              .filter((p) => filter === "All" || filter === p.category)
              .map((p) => (
                <article key={p._id}>
                  <div aria-hidden="true" className={"art a" + p._id}>
                    <i />
                    <i />
                    <i />
                  </div>
                  <h3>{p.name}</h3>
                  {p.detail}
                  <footer>
                    ₹{p.price}
                    <button
                      disabled={busy || cart[p._id] === 9}
                      onClick={() => change(p._id, 1)}
                      aria-label={"Add " + p.name}
                    >
                      <Plus size={19} />
                    </button>
                  </footer>
                </article>
              ))}
          </div>
        </section>
        <aside id="bag">
          <h2>
            <ShoppingBag size={22} /> Your bag (
            {Object.values(cart).reduce((a, b) => a + b, 0)})
          </h2>
          {receipt ? (
            <div role="status">
              <CheckCircle /> <h3>Order placed</h3>
              Show this reference at the campus store and pay ₹{receipt.total}.
              <p>{receipt.id}</p>
            </div>
          ) : !lines.length ? (
            <div className="empty">
              <ShoppingBag size={40} />
              <h3>Your bag is empty</h3>Add an item to get started.
            </div>
          ) : (
            <form onSubmit={checkout}>
              {lines.map((p) => (
                <div className="line" key={p._id}>
                  <b>{p.name}</b>₹{p.price * cart[p._id]}
                  <div>
                    <button
                      type="button"
                      disabled={busy}
                      aria-label={"Decrease " + p.name}
                      onClick={() => change(p._id, -1)}
                    >
                      <Minus size={14} />
                    </button>
                    {cart[p._id]}
                    <button
                      type="button"
                      disabled={busy || cart[p._id] === 9}
                      aria-label={"Increase " + p.name}
                      onClick={() => change(p._id, 1)}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              ))}
              <footer>
                Total <b>₹{total}</b>
              </footer>
              <label>
                Pickup name
                <input
                  name="pickup"
                  required
                  minLength="2"
                  maxLength="50"
                  placeholder="Your name"
                />
              </label>
              {error && <p role="alert">{error}</p>}
              <button className="order" disabled={busy}>
                {busy ? "Placing…" : "Place order"}
              </button>
              <center>Pay at pickup</center>
            </form>
          )}
        </aside>
      </main>
      {!!lines.length && <a href="#bag">View bag · ₹{total}</a>}
    </>
  );
}
createRoot(document.getElementById("root")).render(<Store />);
