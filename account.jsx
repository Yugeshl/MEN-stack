import React, { useState, useEffect } from "react";
import { offers } from "./offers.js";
import { Package, UserRound, Warehouse, House, Bike } from "lucide-react";

export function guest() {
  if (!localStorage.quickGuest) localStorage.quickGuest = crypto.randomUUID();
  return localStorage.quickGuest;
}
export function Contact({ value, update }) {
  return (
    <fieldset>
      <legend>Delivery details</legend>
      {Object.entries({
        name: "Full name",
        phone: "Mobile number",
        email: "Email",
        address: "House number and street",
        city: "City or locality",
        pin: "PIN code",
      }).map(([k, title]) => (
        <label key={k}>
          {title}
          <input
            required
            type={k === "email" ? "email" : k === "phone" ? "tel" : "text"}
            autoComplete={
              {
                name: "name",
                email: "email",
                address: "street-address",
                phone: "tel",
                city: "address-level2",
                pin: "postal-code",
              }[k]
            }
            pattern={
              k === "phone"
                ? "[6-9][0-9]{9}"
                : k === "pin"
                  ? "[1-9][0-9]{5}"
                  : undefined
            }
            placeholder={
              k === "phone" ? "10 digits" : k === "pin" ? "6 digits" : title
            }
            minLength={k === "address" ? 5 : 2}
            maxLength={120}
            value={value[k] || ""}
            onChange={(e) => update({ ...value, [k]: e.target.value })}
          />
        </label>
      ))}
      <p>
        Demo only. Use sample details. Your order is saved in this local store.
      </p>
    </fieldset>
  );
}
export function Coupons({ subtotal, code, select }) {
  return (
    <div className="coupons">
      {offers.map((o) => (
        <button
          type="button"
          key={o.code}
          disabled={!select || subtotal < (o.min || 500)}
          aria-pressed={code === o.code}
          onClick={() => select(code === o.code ? null : o)}
        >
          <b>
            {o.code} · ₹{o.amount} off
          </b>
          {o.label} · ₹{o.min || 500}+
        </button>
      ))}
    </div>
  );
}
export function AccountMenu() {
  return (
    <div className="account">
      <button onClick={() => (location.hash = "orders")} aria-label="Orders">
        <Package size={19} />
        <span>Orders</span>
      </button>
      <details
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget))
            e.currentTarget.open = false;
        }}
      >
        <summary aria-label="Profile">
          <UserRound size={19} />
          <span>Profile</span>
        </summary>
        <div className="menu">
          {["Personal", "Addresses", "Wallet", "Security", "Settings"].map(
            (k) => (
              <button
                key={k}
                onClick={(e) => {
                  e.target.closest("details").open = false;
                  location.hash = k;
                }}
              >
                {k}
              </button>
            ),
          )}
        </div>
      </details>
    </div>
  );
}
function Tracking({ order, now }) {
  const stage = Math.min(
    3,
    Math.max(0, Math.floor((now - Date.parse(order.createdAt)) / 20000)),
  );
  const steps = [
    "Order placed",
    "Picked up at warehouse",
    "Out for delivery",
    "Delivered",
  ];
  return (
    <div className="track">
      <b>{steps[stage]} · Simulation</b>
      <div className="map">
        <Warehouse />
        <div className="route">
          <Bike style={{ left: (stage * 100) / 3 + "%" }} />
        </div>
        <House />
      </div>
      <div className="ends">
        <span>Warehouse</span>
        <span>{order.contact.city}</span>
      </div>
      <ol>
        {steps.map((s, i) => (
          <li key={s} className={i <= stage ? "reached" : ""}>
            {s}
          </li>
        ))}
      </ol>
    </div>
  );
}
export function AccountPage({ page, profile, save, reset }) {
  const [orders, setOrders] = useState(null);
  const [now, setNow] = useState(Date.now);
  const [dark, setDark] = useState(localStorage.theme === "dark");
  const [draft, setDraft] = useState(profile);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!["orders", "Wallet"].includes(page)) return;
    fetch("/api/orders", { headers: { "X-Guest": guest() } })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then(setOrders)
      .catch(() => setMessage("Unable to load orders."));
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [page]);
  return (
    <aside className="accountPage">
      <button onClick={() => (location.hash = "shop")}>← Shop</button>
      <h2>{page === "orders" ? "My orders" : page}</h2>
      {["Personal", "Addresses"].includes(page) && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setMessage(
              save(draft)
                ? "Saved on this device."
                : "Please check your details.",
            );
          }}
        >
          <Contact value={draft} update={setDraft} />
          <button className="order">Save profile & address</button>
        </form>
      )}
      {page === "Settings" && (
        <button
          className="order"
          onClick={() => {
            const theme = dark ? "light" : "dark";
            document.documentElement.dataset.theme = localStorage.theme = theme;
            setDark(!dark);
          }}
        >
          Switch to {dark ? "light" : "dark"} mode
        </button>
      )}
      {page === "Security" && (
        <>
          <p>
            This guest profile belongs to this browser. Resetting removes saved
            contact details and access to this order history. Existing database
            records remain.
          </p>
          <button
            onClick={() => {
              if (
                confirm(
                  "Forget this guest profile and order history on this device?",
                )
              )
                reset();
            }}
          >
            Forget this device
          </button>
        </>
      )}
      {page === "Wallet" && (
        <>
          <h3>
            Coupon savings · ₹
            {orders?.reduce((a, o) => a + o.discount, 0) ?? "…"}
          </h3>
          <p>Apply one offer at payment.</p>
          <Coupons />
        </>
      )}
      {page === "orders" &&
        (!orders
          ? !message && "Loading…"
          : !orders.length
            ? "No orders yet."
            : orders.map((o, i) => (
                <details className="history" key={o._id} open={i === 0}>
                  <summary>
                    #{o._id.slice(-6)} · ₹{o.total} ·{" "}
                    {new Date(o.createdAt).toLocaleString("en-IN")}
                  </summary>
                  <p>{o.lines.map((l) => l.name + " × " + l.qty).join(", ")}</p>
                  <p>
                    {o.contact.address}, {o.contact.city} {o.contact.pin}
                  </p>
                  <p>
                    {o.method === "cod"
                      ? "Cash on delivery"
                      : "Simulated payment"}{" "}
                    · Saved ₹{o.discount}
                  </p>
                  <Tracking order={o} now={now} />
                </details>
              )))}
      <p role="status">{message}</p>
    </aside>
  );
}
