# Quickmart

Quickmart is a **MERN shopping and delivery prototype** for students ordering groceries and study supplies in one basket. Search 94 products across 10 categories, compare coupons, place a demo order and follow its simulated delivery.

[Quick start](#quick-start) · [Try an order](#try-an-order) · [Implementation plan](#implementation-plan) · [Tests](#tests) · [Limitations](#limitations)

![Quickmart storefront with category filters, promotional banners and product cards](store.png)

## Quick start

Install Git and Docker Desktop with Linux containers, or Docker Engine with Docker Compose v2. Start Docker and make sure port 3127 is available. The first build needs internet access to download images and packages. Docker handles Node.js, npm and MongoDB. No local package installation, API keys or environment file are required.

```sh
git clone https://github.com/Yugeshl/MEN-stack.git
cd MEN-stack
docker compose up -d --build --wait
```

Open **[Quickmart on your computer](http://127.0.0.1:3127)**. The link works on the machine running Docker. You can close the terminal once both services are healthy.

Already have the repository? Run the last command from the directory containing [compose.yaml](compose.yaml).

| What you want to do | Command |
| --- | --- |
| Check that both services are healthy | `docker compose ps` |
| Stop the store and database | `docker compose stop` |
| Resume stopped containers | `docker compose start` |
| Rebuild and run after editing code | `docker compose up -d --build --wait` |
| Inspect startup errors | `docker compose logs --tail=80 app mongo` |
| Remove containers and keep saved orders | `docker compose down` |

If the page does not open, check the service status and logs above. If port 3127 is occupied, change the host mapping in [compose.yaml](compose.yaml) to `127.0.0.1:3128:3127`, rerun the build command and open [port 3128](http://127.0.0.1:3128).

## Try an order

Use fictional contact details. This demo stores submitted orders in MongoDB. It never charges a card or dispatches a delivery.

1. Search for **Grid notebook** and add two at ₹249 each. Add one **Studio pencil set** at ₹119. The cart should show **₹617**.
2. Open the cart. Enter a sample name, mobile number, email, street, city and six-digit Indian PIN. The [browser test](demo.js) includes a complete example.
3. Continue to payment and select **CARD50**. Quickmart selects the simulated credit card and reduces the total to **₹567**.
4. Confirm the simulation and choose **Track order**. The map advances every 20 seconds from order placement through warehouse pickup and dispatch to delivery.
5. Refresh and open **Orders** in the same browser. The order should still be there. Open **Profile → Wallet** to check your coupon savings.

| Coupon | Minimum basket | Discount | Eligible payment |
| --- | ---: | ---: | --- |
| SAVE30 | ₹500 | ₹30 | Cash on delivery, simulated UPI or card |
| CARD50 | ₹500 | ₹50 | Simulated credit card |
| CARD75 | ₹800 | ₹75 | Simulated credit card |

One coupon applies per order. The **₹1 Shop** allows one unit of each sample per order.

<details>
<summary>View payment and tracking screenshots</summary>

![Payment choices and coupon calculation](payment.png)

![Simulated delivery route and order history](tracking.png)

</details>

## Implementation plan

The core problem was keeping the price shoppers see at checkout consistent with the order saved in the database. The implementation separates the interactive cart from the final price calculation.

| Stage | Implementation | How to check it |
| --- | --- | --- |
| 1. Build the catalog | Seed missing MongoDB products by stable ID. React renders category rows, search results and product detail pages. | Restart the app and confirm the catalog still has 94 products. |
| 2. Manage the cart | Store quantities by product ID in React. Derive the subtotal from the selected products. | Reduce a quantity to zero and check that the item disappears. |
| 3. Validate checkout | Share contact and coupon rules between React and Express. Express looks up prices in MongoDB and recalculates the total. | Submit an altered price in the API tests and verify the stored total. |
| 4. Preserve order history | Save item names, prices, quantities, discount, delivery details and the order timestamp together. | Reopen Orders after refreshing. Historical totals use the saved prices. |
| 5. Simulate delivery | Calculate the delivery stage from elapsed time since the order was created. | Reopen tracking after one minute and check for Delivered. |

## Architecture and build

```mermaid
flowchart LR
    UI[React in browser] -->|HTTP on localhost port 3127| API[Express on Node.js]
    API -->|Internal Docker network| DB[(MongoDB 8)]
    DB --> V[Docker volume]
```

The [Dockerfile](Dockerfile) uses a multi-stage build. Node.js 24 installs the locked dependencies with `npm ci`. Vite compiles the React frontend into `dist/`. The runtime image includes that build, the Express server and production dependencies. Express serves both the UI and the JSON API on the same port.

Compose starts MongoDB first and waits for its health check. The app connects, seeds missing products and begins listening. Only the app port is published to localhost. The internal Compose project and database retain the original name `deskdrop` so existing installations keep their saved orders.

| File | Responsibility |
| --- | --- |
| [main.jsx](main.jsx) · [style.css](style.css) | Storefront, product navigation, cart, checkout and responsive themes |
| [account.jsx](account.jsx) | Guest profile, address form, coupon wallet, device reset and tracking |
| [offers.js](offers.js) | Shared contact validation and discount eligibility |
| [server.js](server.js) | MongoDB connection, HTTP startup and graceful shutdown |
| [app.js](app.js) | Catalog seeding, API routes, order calculations and error handling |

### API

| Endpoint | Behavior |
| --- | --- |
| `GET /api/products` | Returns the catalog sorted by product ID. |
| `POST /api/orders` | Accepts contact details, item IDs and quantities, payment method and an optional coupon. Returns the order ID and total with HTTP 201. |
| `GET /api/orders` | Returns the current guest’s orders, newest first. |

Both order routes use the browser-generated `X-Guest` header. Invalid contacts, duplicate or unknown products, invalid quantities and ineligible coupons return HTTP 400. React keeps cart items if submission fails.

## Tests

Run the following command from the repository root. The optional test container installs Chromium and runs both suites. It removes itself when the command finishes.

```sh
docker compose run --rm --build checks
```

- [API integration tests](app.test.js) cover repeatable seeding, invalid inputs, server-side pricing, coupon restrictions, ₹1 limits and guest order separation.
- [Playwright browser tests](demo.js) exercise search, product details, cart changes, card and cash-on-delivery checkout, order tracking after refresh and theme switching at 1360px and 390px.

Look for zero failed Node tests followed by `1360 passed` and `390 passed`. The suites use temporary databases and save screenshots under `shots/`.

## Limitations

- Guest access is browser-specific. Anyone with the guest ID can access that guest’s orders. Use fictional details and keep the demo local.
- The cart resets on refresh. An optional saved address and guest ID persist in browser storage. Forgetting the device leaves existing orders in MongoDB.
- Payments, wallet savings and tracking are simulations. There is no live GPS, inventory reservation or payment gateway. Retrying after a lost response can create a duplicate order.
- Product images are AI-generated examples stored in three local image sheets.

## My experience with Code0

I enjoyed using the Code0 extension in VS Code while working on Quickmart. What I appreciated most was being able to get assistance directly in the editor while keeping the relevant code in view. It fit naturally into my workflow, and I’d be happy to use it again on future projects.
