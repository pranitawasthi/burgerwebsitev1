# Burger Shop Backend

## Setup Instructions

1. Copy `.env.example` to `.env` and update values:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/burger-shop
JWT_SECRET=your_jwt_secret
SHOP_SECRET=your_shop_secret_key
```

2. Install dependencies:

```bash
npm install express mongoose bcrypt jsonwebtoken multer dotenv cors socket.io
```

3. Seed initial shop owner account (optional):

```bash
node seed.js
```

4. Run the server:

```bash
node server.js
```

## API Endpoints

- Auth:
  - `POST /auth/register` - customer registration
  - `POST /auth/login` - login
  - `POST /auth/register-shop` - create shop owner (requires secret key)
- Products:
  - `POST /products` - create product (shopOwner)
  - `GET /products` - list products (public)
  - `PATCH /products/:id` - update product (shopOwner)
  - `DELETE /products/:id` - delete product (shopOwner)
- Orders:
  - `POST /orders` - place order (customer)
  - `GET /orders` - list orders (shopOwner sees all, customer sees own)
  - `PATCH /orders/:id/confirm` - confirm order (shopOwner)
  - `POST /orders/:id/pay` - pay order (customer)

## Real-time

Uses Socket.IO for live order notifications to shop owners.

