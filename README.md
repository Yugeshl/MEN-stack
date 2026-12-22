# Quickmart

A campus convenience store for students who want to reserve supplies between classes. Search 91 products across nine categories, adjust quantities, enter a pickup name and show the order reference at the store. Review your bag, then choose simulated UPI or pay at pickup. No money is transferred.

![Quickmart catalog and pickup bag](store.png)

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

Select any product for its pack size, price, category and related items. Checkout shows how much is due now and at pickup for each demo payment option.

## How an order works

1. `server.js` connects to MongoDB and starts Express inside the app container. `app.js` inserts missing catalog entries without overwriting existing prices.
2. Vite builds the React app in `main.jsx`. Express serves the build and handles `GET /api/products`. React tracks quantities by product ID and derives the displayed total in whole rupees.
3. `POST /api/orders` accepts a name, payment choice and an array of product IDs and quantities. Express validates the trimmed name (2–50 characters), unique known IDs and integer quantities (1–9). It calculates the total from MongoDB and saves a snapshot of each line so later price changes leave existing orders intact.
4. React clears the bag after a successful response. On failure it keeps the selections and displays an error.

## Verification

Run `docker compose run --rm --build checks` to build the optional test container and run both suites. Chromium and Playwright run in that container. Tests use unique temporary databases and remove them on completion. Screenshots go to the local `shots/` folder.

- Node integration tests cover repeatable seeding, invalid orders, altered client prices and persisted totals.
- Browser tests cover search, category filters, cart updates, checkout navigation and both payment options at desktop and mobile sizes.
- To check manually, add two grid notebooks and one pencil set. The total should be ₹617. Decrease the pencil set to zero and verify it disappears and the total becomes ₹498.

Product images are AI-generated studio-style illustrations combined in three local image sheets. They represent sample products.

## Prototype limits

The bag resets on refresh. There is no stock tracking, staff dashboard, authentication or online payment. Repeating an order after a lost response can create a duplicate. Use sample names for demos.

## Code0 usage

Code0 was not used in this implementation. The assessment's required Code0 activities remain outstanding.


