export const offers = [
  { code: "SAVE30", amount: 30, label: "Any payment" },
  { code: "CARD50", amount: 50, label: "Demo credit card", card: true },
  {
    code: "CARD75",
    amount: 75,
    label: "Demo credit card",
    card: true,
    min: 800,
  },
];
export function savings(code, total, method) {
  const offer = offers.find((o) => o.code === code);
  return offer &&
    total >= (offer.min || 500) &&
    (!offer.card || method === "card")
    ? offer.amount
    : 0;
}
export function validContact(c) {
  return (
    c &&
    ["name", "phone", "email", "address", "city", "pin"].every(
      (k) =>
        typeof c[k] === "string" &&
        c[k].trim().length >= 2 &&
        c[k].length <= 120,
    ) &&
    c.address.trim().length >= 5 &&
    /^[6-9]\d{9}$/.test(c.phone) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email) &&
    /^[1-9]\d{5}$/.test(c.pin)
  );
}
