# DeskDrop

A campus stationery shop for students who want to reserve supplies between classes. Search 16 products across seven categories, adjust quantities, enter a pickup name and show the order reference at the store. Review your bag, then choose simulated UPI or pay at pickup. No money is transferred.

![DeskDrop catalog and pickup bag](store.png)

![Demo payment screen](payment.png)

## Run locally

Use Node.js 24 or 26 and npm.

```sh
git clone https://github.com/Yugeshl/MEN-stack.git
cd MEN-stack
npm ci
npm run build
npm start
```

Open http://127.0.0.1:3127 after the server prints its address. Repeat the build after changing the UI.

By default the launcher downloads a real MongoDB binary on first use (about 882 MB on the tested Windows machine) and stores data in the ignored `.data` folder. Alternatively set `MONGODB_URI` in your shell before starting to use an existing MongoDB server. The app writes to the `deskdrop` database. Keep credentials out of Git. Use `PORT` to change the port.

## How an order works

1. `server.js` connects to MongoDB and starts Express on localhost. `app.js` inserts missing catalog entries without overwriting existing prices.
2. Vite builds the React app in `main.jsx`. Express serves the build and handles `GET /api/products`. React tracks quantities by product ID and derives the displayed total in whole rupees.
3. `POST /api/orders` accepts a name, payment choice and an array of product IDs and quantities. Express validates the trimmed name (2–50 characters), unique known IDs and integer quantities (1–9). It calculates the total from MongoDB and saves a snapshot of each line so later price changes leave existing orders intact.
4. React clears the bag after a successful response. On failure it keeps the selections and displays an error.

## Verification

- `npm test` runs Node integration tests against a temporary MongoDB instance. Tests cover repeatable seeding, invalid orders, altered client prices and persisted totals.
- `npm run build` followed by `node demo.js` uses installed Microsoft Edge through Playwright to check filtering, quantity changes and checkout at 1360px and 390px. It refreshes the screenshot above. Both test commands use isolated databases and require the MongoDB binary.
- To check manually, add two grid notebooks and one pencil set. The total should be ₹617. Decrease the pencil set to zero and verify it disappears and the total becomes ₹498.

## Prototype limits

The bag resets on refresh. There is no stock tracking, staff dashboard, authentication or online payment. Repeating an order after a lost response can create a duplicate. Use sample names for demos.

## Code0 usage

Code0 was not used in this implementation. The assessment's required Code0 activities remain outstanding.

