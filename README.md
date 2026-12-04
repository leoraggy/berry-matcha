# Berry Matcha

## Project Overview

Berry Matcha is a full-stack online ordering application for a matcha and tea
shop. Customers can browse drinks, customize orders, choose a pickup location
and time, and check out with Stripe. Administrators can manage drinks,
toppings, locations, hours, and orders.

The project demonstrates a maintainable full-stack application with a React
frontend, a REST API, persistent data storage, and third-party integrations.

Technologies used:

- React, React Router, Vite, and CSS Modules
- Node.js and Express, organized with routes, controllers, and models
- MongoDB with Mongoose
- Passport and Google OAuth for administrator sign-in
- Stripe Checkout and webhooks
- Google Cloud Storage for drink images
- Docker, GitHub Actions, Artifact Registry, and Cloud Run

Live site: [berrymatcha.leoragual.dev](https://berrymatcha.leoragual.dev/)

## API Endpoints

| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/drinks` | Lists drinks. | Public |
| **GET** | `/api/drinks/:id` | Gets a drink by ID. | Public |
| **GET** | `/api/drinks/sales` | Gets drink sales data. | Admin |
| **POST** | `/api/drinks` | Creates a drink. | Admin |
| **PUT** | `/api/drinks/:id` | Updates a drink. | Admin |
| **DELETE** | `/api/drinks/:id` | Deletes a drink. | Admin |
| **POST** | `/api/drinks/image` | Uploads a drink image (`image` multipart field). | Admin |
| **GET** | `/api/locations` | Lists pickup locations and hours. | Public |
| **POST** | `/api/locations` | Creates a pickup location. | Admin |
| **PUT** | `/api/locations/:id` | Updates a pickup location. | Admin |
| **GET** | `/api/toppings` | Lists toppings. | Public |
| **GET** | `/api/toppings/:id` | Gets a topping by ID. | Public |
| **POST** | `/api/toppings` | Creates a topping. | Admin |
| **DELETE** | `/api/toppings/:id` | Deletes a topping. | Admin |
| **GET** | `/api/cart` | Gets the current session's cart. | Session |
| **POST** | `/api/cart/items` | Adds an item to the current cart. | Session |
| **DELETE** | `/api/cart/items/:cartItemId` | Removes an item from the current cart. | Session |
| **GET** | `/api/orders` | Lists orders. | Admin |
| **GET** | `/api/orders/calendar` | Gets orders for the admin calendar. | Admin |
| **GET** | `/api/orders/:id` | Gets an order by ID. | Admin |
| **POST** | `/api/orders` | Creates an order. | Admin |
| **PUT** | `/api/orders/:id` | Updates an order. | Admin |
| **DELETE** | `/api/orders/:id` | Deletes an order. | Admin |
| **GET** | `/api/auth/google` | Starts Google OAuth sign-in. | Public |
| **GET** | `/api/auth/google/callback` | Handles the Google OAuth callback. | OAuth |
| **GET** | `/api/auth/me` | Gets the current administrator session. | Session |
| **POST** | `/api/auth/logout` | Ends the administrator session. | Session |
| **POST** | `/api/create-checkout-session` | Creates a Stripe Checkout session. | Session |
| **GET** | `/api/order-details?session_id=:sessionId` | Gets details for a completed checkout. | Checkout session |
| **POST** | `/api/stripe/webhook` | Receives Stripe webhook events. | Stripe signature |
| **GET** | `/health/live` | Checks whether the server is running. | Public |
| **GET** | `/health/ready` | Checks whether the server and MongoDB are ready. | Public |

Administrator endpoints require a signed-in Google account whose email is
configured in `ADMIN_EMAILS`.

## Pages

| Path | Description | Access |
| :--- | :--- | :--- |
| `/` | Home page. | Public |
| `/about` | About Berry Matcha. | Public |
| `/menu` | Browse drinks. | Public |
| `/menu/:id` | View and customize a drink. | Public |
| `/order` | Review the cart and choose pickup details. | Public |
| `/success` | Checkout success page. | Public |
| `/loading` | Checkout loading page. | Public |
| `/admin` | Admin dashboard for shop management. | Admin |

Unknown paths display the not-found page.

## Project Setup

### Requirements

- Node.js and npm
- A MongoDB database
- Stripe test credentials for local checkout
- Google OAuth credentials for administrator sign-in
- A Google Cloud Storage bucket and credentials if testing image uploads

### Configure the backend

From the project root, copy the example environment file:

```powershell
Copy-Item backend\.env.example backend\.env
```

Fill in the values in `backend/.env`. The backend requires a MongoDB
`CONNECTION_STRING`, Stripe `STRIPE_PRIVATE_KEY` and
`STRIPE_WEBHOOK_SECRET`, and a `SESSION_SECRET` of at least 32 characters.
Google sign-in also requires `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
`GOOGLE_CALLBACK_URL`, `CLIENT_URL`, and `ADMIN_EMAILS`.

For local development, use:

- `CLIENT_URL=http://localhost:5173`
- `GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback`

Register the callback URL in the Google OAuth client. Never commit `.env`
files, OAuth secrets, Stripe secrets, or service-account private keys.

### Install, seed, and run

In one terminal:

```powershell
Set-Location backend
npm install
npm run seed
npm run dev
```

Run `npm run seed` once against a clean database to add sample drinks,
locations, and a topping.

In a second terminal:

```powershell
Set-Location frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Vite proxies `/api`
requests to the backend at `http://localhost:3000`.

### Run with Docker

From the project root, after configuring `backend/.env`:

```powershell
docker build -t berry-matcha .
docker run --name berry-matcha --env-file backend\.env -p 3000:3000 berry-matcha
```

Open [http://localhost:3000](http://localhost:3000).

### Deploy to Cloud Run

The workflow in `.github/workflows/main.yml` builds and pushes the image to
Artifact Registry, then deploys it to Cloud Run when changes are pushed to
`master`. Configure its required secrets in the GitHub `production`
environment. For Cloud Storage uploads in Cloud Run, assign the service a
runtime service account with permission to create objects in the image bucket;
do not deploy a service-account private key with the container.
