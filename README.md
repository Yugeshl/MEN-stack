# Quickmart

Quickmart is a local MERN delivery demo with 94 products across ten categories. Browse the ₹1 Shop, enter sample delivery details and choose cash on delivery, simulated UPI or a demo credit card. No payments or deliveries take place.

![Quickmart catalog and cart](store.png)

![Demo payment screen](payment.png)

## Run with Docker Compose

Start Docker Desktop in Linux container mode. Docker handles the Node dependencies, React build and MongoDB. The first build needs internet access and disk space for Docker images.

```sh
git clone https://github.com/Yugeshl/MEN-stack.git
cd MEN-stack
docker compose up -d --build --wait
```

Open http://127.0.0.1:3127 on this computer. The app runs in the background with the terminal closed. Only the app port is published to localhost. MongoDB uses an internal Docker network and a named volume.

| Task | Command |
| --- | --- |
| Check health | `docker compose ps` |
| Stop | `docker compose stop` |
| Resume | `docker compose start` |
| Rebuild after changes | `docker compose up -d --build --wait` |
| Follow logs | `docker compose logs -f app` |
| Remove containers while retaining orders | `docker compose down` |

Select a product to open its details. Profile provides a saved contact and address, a savings wallet, a device reset and light or dark mode. The wallet tracks coupon savings only.

## How an order works

1. `server.js` connects to MongoDB and starts Express inside the app container. `app.js` inserts missing catalog entries without overwriting existing prices.
2. Vite builds the React app in `main.jsx`. Express serves the build and handles `GET /api/products`. React tracks quantities by product ID and derives the displayed total in whole rupees.
3. Express validates the delivery contact, Indian mobile and PIN, payment option and unique product quantities. The server calculates prices from MongoDB and applies one eligible coupon. Each ₹1 sample is limited to one per order.
4. React clears the bag after a successful response. On failure it keeps the selections and displays an error.

## Offers and tracking

SAVE30 saves ₹30 from ₹500. CARD50 saves ₹50 from ₹500 and CARD75 saves ₹75 from ₹800 using the simulated credit card. Card offers select that method automatically.

Orders shows this browser’s order history. A simulated route progresses every 20 seconds from placement to warehouse pickup, dispatch and delivery. It uses elapsed time and a schematic map without live GPS.

![Simulated order tracking](tracking.png)

## Verification

Run `docker compose run --rm --build checks` to build the optional test container and run both suites. Chromium and Playwright run in that container. Tests use unique temporary databases and remove them on completion. Screenshots go to the local `shots/` folder.

- Node integration tests cover repeatable seeding, invalid orders, altered client prices and persisted totals.
- Browser tests cover search, category filters, cart updates, checkout navigation and card and COD checkout, order history, the theme switch and ₹1 limits at desktop and mobile sizes.
- To check manually, add two grid notebooks and one pencil set. The total should be ₹617. Decrease the pencil set to zero and verify it disappears and the total becomes ₹498.

Product images are AI-generated studio-style illustrations combined in three local image sheets. They represent sample products.

## Prototype limits

The bag resets on refresh. There is no stock tracking, staff dashboard, authentication or online payment. Repeating an order after a lost response can create a duplicate. Use fictional contact details. MongoDB stores the delivery information with each order. Optional profile details and the guest ID persist in browser storage. Guest access is device-specific and unsuitable for production. Previous anonymous pickup orders are not linked.

## Code0 usage

Code0 was not used in this implementation. The assessment's required Code0 activities remain outstanding.



