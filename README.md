# Berry Matcha

## Project Overview

Berry Matcha is a full-stack ecommerce application for a matcha business. Customers can browse and order a drink, choose a pickup location
and time, and checkout using Stripe. Admins can manage the menu, location, and hours.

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

| Method             | Endpoint                                   | Description                                      | Access           |
| :----------------- | :----------------------------------------- | :----------------------------------------------- | :--------------- |
| **GET POST**       | `/api/drinks`                              | Drinks endpoints.                                | Public           |
| **GET PUT DELETE** | `/api/drinks/:id`                          | Gets a drink by ID.                              | Public           |
| **GET**            | `/api/drinks/sales`                        | Gets drink sales data.                           | Admin            |
| **POST**           | `/api/drinks/image`                        | Uploads a drink image (`image` multipart field). | Admin            |
| **GET POST**       | `/api/locations`                           | Lists pickup locations and hours.                | Public           |
| **PUT**            | `/api/locations/:id`                       | Updates a pickup location.                       | Admin            |
| **GET POST**       | `/api/toppings`                            | Lists endpoints.                                 | Public           |
| **GET DELETE**     | `/api/toppings/:id`                        | Gets a topping by ID.                            | Public           |
| **GET**            | `/api/cart`                                | Gets the current session's cart.                 | Session          |
| **POST**           | `/api/cart/items`                          | Adds an item to the current cart.                | Session          |
| **DELETE**         | `/api/cart/items/:cartItemId`              | Removes an item from the current cart.           | Session          |
| **GET POST**       | `/api/orders`                              | Order endpoints.                                 | Admin            |
| **GET PUT DELETE** | `/api/orders/:id`                          | Gets an order by ID.                             | Admin            |
| **GET**            | `/api/orders/calendar`                     | Gets orders for the admin calendar.              | Admin            |
| **GET**            | `/api/auth/google`                         | Starts Google OAuth sign-in.                     | Public           |
| **GET**            | `/api/auth/google/callback`                | Handles the Google OAuth callback.               | OAuth            |
| **GET**            | `/api/auth/me`                             | Gets the current administrator session.          | Session          |
| **POST**           | `/api/auth/logout`                         | Ends the administrator session.                  | Session          |
| **POST**           | `/api/create-checkout-session`             | Creates a Stripe Checkout session.               | Session          |
| **GET**            | `/api/order-details?session_id=:sessionId` | Gets details for a completed checkout.           | Checkout session |
| **POST**           | `/api/stripe/webhook`                      | Receives Stripe webhook events.                  | Stripe signature |
| **GET**            | `/health/live`                             | Checks whether the server is running.            | Public           |
| **GET**            | `/health/ready`                            | Checks whether the server and MongoDB are ready. | Public           |

Administrator endpoints require a signed-in Google account whose email is
configured in `ADMIN_EMAILS`.

## Pages

| Path        | Description                                | Access |
| :---------- | :----------------------------------------- | :----- |
| `/`         | Home page.                                 | Public |
| `/about`    | About Berry Matcha.                        | Public |
| `/menu`     | Browse drinks.                             | Public |
| `/menu/:id` | View and customize a drink.                | Public |
| `/order`    | Review the cart and choose pickup details. | Public |
| `/success`  | Checkout success page.                     | Public |
| `/admin`    | Admin dashboard for shop management.       | Admin  |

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

```bash
copy backend/.env.example backend/.env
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

```bash
cd backend
npm install
npm run seed
npm run dev
```

Run `npm run seed` once against a clean database to add sample drinks,
locations, and a topping.

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Vite proxies `/api`
requests to the backend at `http://localhost:3000`.

### Run with Docker

From the project root, after configuring `backend/.env`:

```bash
docker build -t berry-matcha .
docker run --name berry-matcha --env-file backend\.env -p 3000:3000 berry-matcha
```

# Archecture of Project

<img width="552" height="444" alt="Berry Matcha drawio" src="https://github.com/user-attachments/assets/46411807-84c0-4353-9c0d-bb3b7a77bc5f" />
