import {
  guest,
  AccountMenu,
  AccountPage,
  Contact,
  Coupons,
} from "./account.jsx";
import { savings, validContact } from "./offers.js";
document.documentElement.dataset.theme = localStorage.theme || "light";
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Search,
  ArrowLeft,
  ShoppingCart,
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

function Photo({ id }) {
  if (id >= 91) id = [60, 1, 2][id - 91];
  if (id >= 41) {
    const cell = id - 41;
    return (
      <span
        className="photo extra"
        aria-hidden="true"
        style={{
          backgroundPosition:
            (cell % 5) * 25 + "% " + (Math.floor(cell / 5) * 100) / 9 + "%",
        }}
      />
    );
  }
  if (id >= 16) {
    const i = id - 16;
    return (
      <span
        aria-hidden="true"
        className="photo fresh"
        style={{
          backgroundPosition:
            (i % 5) * 25 + "% " + Math.floor(i / 5) * 25 + "%",
        }}
      />
    );
  }
  return (
    <span
      className="photo"
      aria-hidden="true"
      style={{
        backgroundPosition:
          ((id % 4) * 100) / 3 + "% " + (Math.floor(id / 4) * 100) / 3 + "%",
      }}
    />
  );
}
function Store() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(location.hash.slice(1) || "shop");
  const [profile, setProfile] = useState(() =>
    JSON.parse(localStorage.quickProfile || "{}"),
  );
  const [contact, setContact] = useState(profile);
  const [remember, setRemember] = useState(false);
  const [code, setCode] = useState("");
  function save(value) {
    if (!validContact(value)) return false;
    localStorage.quickProfile = JSON.stringify(value);
    setProfile(value);
    setContact(value);
    return true;
  }
  function reset() {
    localStorage.removeItem("quickGuest");
    localStorage.removeItem("quickProfile");
    location.replace(location.pathname);
  }
  const [method, setMethod] = useState("demo");
  useEffect(() => {
    const sync = () => {
      setPage(location.hash.slice(1) || "shop");
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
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
  const subtotal = lines.reduce((sum, p) => sum + p.price * cart[p._id], 0);
  const discount = savings(code, subtotal, method);
  const total = subtotal - discount;
  const account = [
    "orders",
    "Personal",
    "Addresses",
    "Wallet",
    "Security",
    "Settings",
  ].includes(page);
  const visible = products.filter(
    (p) =>
      (filter === "All" || filter === p.category) &&
      (p.name + " " + p.detail + " " + p.category)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const payment =
    page === "payment" && lines.length > 0 && validContact(contact);
  const review = page === "checkout" && lines.length > 0;
  const done = page === "success" && receipt;
  const categories = [
    "₹1 Shop",
    "Fresh",
    "Breakfast",
    "Snacks",
    "Drinks",
    "Paper",
    "Tools",
    "Bags",
    "Tech",
    "Art",
  ];
  const browsing = filter === "All" && !query.trim();
  const shelves = browsing
    ? [
        ["Farm picks", "Fresh"],
        ["₹1 Shop", "₹1 Shop"],
        ["Breakfast essentials", "Breakfast"],
        ["Snacks & treats", "Snacks"],
        ["Cool drinks", "Drinks"],
        ["Study supplies", "Paper", "Tools", "Art"],
        ["Bags & tech", "Bags", "Tech"],
      ]
    : [[query.trim() ? "Search results" : filter]];
  function choose(category) {
    setFilter(category);
    setQuery("");
    window.scrollTo(0, 0);
  }
  const product = products.find((p) => page === "product/" + p._id);
  const shop = !account && !payment && !review && !done && !product;
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  function openCategory() {
    choose(product.category);
    location.hash = "shop";
  }
  function change(id, delta) {
    setReceipt(null);
    setCode("");
    setError("");
    setCart((old) => ({ ...old, [id]: (old[id] || 0) + delta }));
  }
  async function checkout(event) {
    event.preventDefault();
    if (shop) {
      location.hash = "checkout";
      return;
    }

    if (!validContact(contact))
      return setError("Enter a valid address, mobile, email and PIN code.");
    if (!payment) {
      if (remember) save(contact);
      setError("");
      location.hash = "payment";
      return;
    }
    setBusy(true);
    setError("");
    try {
      const items = lines.map((p) => ({ id: p._id, qty: cart[p._id] }));
      const order = await request("/api/orders", {
        method: "POST",
        headers: { "X-Guest": guest(), "Content-Type": "application/json" },
        body: JSON.stringify({
          contact,
          items,
          method,
          coupon: discount ? code : "",
        }),
      });
      setReceipt({ ...order, method });
      setContact(remember ? contact : profile);
      setCode("");
      location.hash = "success";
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
          <ShoppingCart className="brandCart" aria-hidden="true" size={38} strokeWidth={2.5} />
          Quickmart
        </strong>

        {shop && (
          <>
            <div className="search">
              <Search size={20} />
              <input
                type="search"
                aria-label="Search products"
                placeholder="Search for fruit, snacks, notebooks…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <button
              className="cart"
              disabled={!lines.length}
              onClick={() => (location.hash = "checkout")}
              aria-label="Checkout"
            >
              <ShoppingBag size={20} />
              {lines.length ? "₹" + total : "My cart"}
            </button>
          </>
        )}
        <AccountMenu />
      </header>
      <main className={shop || product ? "store" : "step"} key={page}>
        {shop && (
          <section>
            {browsing && (
              <div className="promos">
                {[
                  ["Fresh from the farm", "Fresh", 19],
                  ["A little sweet break", "Snacks", 32],
                  ["Breakfast favourites", "Breakfast", 27],
                ].map(([title, category, id]) => (
                  <button key={category} onClick={() => choose(category)}>
                    <strong>{title}</strong>
                    <span>Shop now →</span>
                    <Photo id={id} />
                  </button>
                ))}
              </div>
            )}
            <nav>
              {["All", ...categories].map((f) => (
                <button
                  key={f}
                  aria-pressed={filter === f}
                  onClick={() => {
                    setFilter(f);
                    setQuery("");
                  }}
                >
                  {f}
                </button>
              ))}
            </nav>
            {shelves.map(([title, ...groups]) => {
              const items = visible.filter(
                (p) => !groups.length || groups.includes(p.category),
              );
              return (
                <section key={title}>
                  <div className="heading">
                    <h2>{title}</h2>
                    {browsing && groups.length === 1 && (
                      <button onClick={() => choose(groups[0])}>
                        See all ›
                      </button>
                    )}
                  </div>
                  <div className={browsing ? "rail" : "results"}>
                    {!items.length && <p>No matches. Try another search.</p>}
                    {items.map((p) => (
                      <article key={p._id}>
                        <button
                          className="openProduct"
                          aria-label={"View " + p.name}
                          onClick={() => (location.hash = "product/" + p._id)}
                        />
                        <div className="art">
                          <Photo id={p._id} />
                        </div>
                        <h3>{p.name}</h3>
                        {p.detail}
                        <footer>
                          ₹{p.price}
                          {cart[p._id] ? (
                            <div className="counter">
                              <button
                                aria-label={"Remove one " + p.name}
                                onClick={() => change(p._id, -1)}
                              >
                                <Minus size={15} />
                              </button>
                              {cart[p._id]}
                              <button
                                disabled={
                                  cart[p._id] === (p.price === 1 ? 1 : 9)
                                }
                                aria-label={"Add another " + p.name}
                                onClick={() => change(p._id, 1)}
                              >
                                <Plus size={15} />
                              </button>
                            </div>
                          ) : (
                            <button
                              className="add"
                              aria-label={"Add " + p.name}
                              onClick={() => change(p._id, 1)}
                            >
                              <Plus size={23} />
                            </button>
                          )}
                        </footer>
                      </article>
                    ))}
                  </div>
                </section>
              );
            })}
          </section>
        )}
        {product && (
          <section className="detail">
            <button onClick={() => (location.hash = "shop")}>
              <ArrowLeft size={16} /> Back to store
            </button>
            <div className="productInfo">
              <Photo id={product._id} />
              <div>
                <button className="department" onClick={openCategory}>
                  {product.category} ›
                </button>
                <h1>{product.name}</h1>
                <p>{product.detail}</p>
                <h2>₹{product.price}</h2>
                <p>
                  <MapPin size={15} /> Free delivery · Demo store
                </p>
                {cart[product._id] ? (
                  <div className="counter">
                    <button
                      aria-label="Decrease quantity"
                      onClick={() => change(product._id, -1)}
                    >
                      −
                    </button>
                    {cart[product._id]}
                    <button
                      aria-label="Increase quantity"
                      disabled={
                        cart[product._id] >= (product.price === 1 ? 1 : 9)
                      }
                      onClick={() => change(product._id, 1)}
                    >
                      +
                    </button>
                  </div>
                ) : (
                  <button
                    className="order"
                    onClick={() => change(product._id, 1)}
                  >
                    Add to cart · ₹{product.price}
                  </button>
                )}
                {!!count && (
                  <button
                    className="order"
                    onClick={() => (location.hash = "checkout")}
                  >
                    Review cart · {count} · ₹{total}
                  </button>
                )}
              </div>
            </div>
            <h2>More in {product.category}</h2>
            <div className="rail">
              {products
                .filter(
                  (p) =>
                    p.category === product.category && p._id !== product._id,
                )
                .slice(0, 6)
                .map((p) => (
                  <button
                    className="related"
                    key={p._id}
                    onClick={() => (location.hash = "product/" + p._id)}
                  >
                    <Photo id={p._id} />
                    {p.name} · ₹{p.price}
                  </button>
                ))}
            </div>
          </section>
        )}
        {account && (
          <AccountPage
            page={page}
            profile={profile}
            save={save}
            reset={reset}
          />
        )}
        {!account && !shop && !product && (
          <aside id="bag">
            {!shop && !done && (
              <button
                disabled={busy}
                onClick={() => (location.hash = payment ? "checkout" : "shop")}
              >
                <ArrowLeft size={16} />
                {payment ? "Edit order" : "Shop more"}
              </button>
            )}
            <h2>
              <ShoppingBag size={22} />{" "}
              {payment
                ? "2 / 2 · Payment"
                : review
                  ? "1 / 2 · Review order"
                  : done
                    ? "Confirmation"
                    : "Your bag (" +
                      Object.values(cart).reduce((a, b) => a + b, 0) +
                      ")"}
            </h2>
            {done ? (
              <div role="status">
                <CheckCircle /> <h3>Order placed</h3>
                Order confirmed · ₹{receipt.total}.{" "}
                {receipt.method !== "cod"
                  ? "Demo payment complete. No money charged."
                  : "Cash on delivery."}
                <p>{receipt.id}</p>
                <button
                  className="order"
                  onClick={() => (location.hash = "orders")}
                >
                  Track order
                </button>
                <button
                  className="order"
                  onClick={() => (location.hash = "shop")}
                >
                  Continue shopping
                </button>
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
                    <Photo id={p._id} />
                    <b>{p.name}</b>₹{p.price * cart[p._id]}
                    {payment ? (
                      <span>Qty {cart[p._id]}</span>
                    ) : (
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
                          disabled={
                            busy || cart[p._id] === (p.price === 1 ? 1 : 9)
                          }
                          aria-label={"Increase " + p.name}
                          onClick={() => change(p._id, 1)}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
                <footer>
                  Total <b>₹{total}</b>
                </footer>
                {review && (
                  <>
                    <Contact value={contact} update={setContact} />
                    <label className="option">
                      <input
                        type="checkbox"
                        checked={remember}
                        onChange={(e) => setRemember(e.target.checked)}
                      />
                      Save contact & address on this device
                    </label>
                  </>
                )}
                {payment && (
                  <>
                    <p>
                      Deliver to {contact.name} · {contact.address},{" "}
                      {contact.city} {contact.pin}
                    </p>
                    {Object.entries({
                      cod: "Cash on delivery",
                      demo: "UPI simulation",
                      card: "Credit card simulation",
                    }).map(([key, title]) => (
                      <label className="option" key={key}>
                        <input
                          type="radio"
                          disabled={busy}
                          checked={method === key}
                          onChange={() => {
                            setMethod(key);
                            if (!savings(code, subtotal, key)) setCode("");
                          }}
                        />
                        {title}
                      </label>
                    ))}
                    <h3>Offers · choose one</h3>
                    <Coupons
                      subtotal={subtotal}
                      code={code}
                      select={
                        busy
                          ? null
                          : (o) => {
                              setCode(o?.code || "");
                              if (o?.card) setMethod("card");
                            }
                      }
                    />
                    <div className="paySummary" role="status">
                      <b>
                        {method === "cod"
                          ? "Pay the delivery partner"
                          : "Simulation only · No money charged"}
                      </b>
                      <p>
                        Subtotal <strong>₹{subtotal}</strong>
                      </p>
                      <p>
                        Discount <strong>−₹{discount}</strong>
                      </p>
                      <p>
                        {method === "cod" ? "Due on delivery" : "Demo payment"}
                        <strong>₹{total}</strong>
                      </p>
                    </div>
                  </>
                )}
                {error && <p role="alert">{error}</p>}
                <button className="order" disabled={busy}>
                  {busy
                    ? method !== "cod"
                      ? "Simulating payment…"
                      : "Reserving order…"
                    : shop
                      ? "Checkout →"
                      : review
                        ? "Continue to payment"
                        : method !== "cod"
                          ? "Simulate payment · ₹" + total
                          : "Place order"}
                </button>
              </form>
            )}
          </aside>
        )}
      </main>
      {shop && !!lines.length && <a href="#checkout">Checkout · ₹{total}</a>}
    </>
  );
}
createRoot(document.getElementById("root")).render(<Store />);
