# 🚀 Quick Start Guide

## System is Live & Running! ✅

Both servers are currently running:

- **Frontend**: http://localhost:5174
- **Backend API**: http://localhost:3000
- **Database**: MySQL connected and synced

## Login Credentials

### 1. Seed Database First

```bash
cd backend
npm run seed
```

This creates:

- Admin user: `admin@example.com` / `admin123`
- 8 sample products (iPhone, MacBook, Sony headphones, Nike shoes, Zelda game, Kindle, Levi's jeans, Instant Pot)

### 2. Start Both Servers

```bash
# Backend (Terminal 1)
cd backend
npm run dev   # http://localhost:3000

# Frontend (Terminal 2)
cd frontend
npm run dev   # http://localhost:5174
```

### Admin Account

```
Email: admin@example.com
Password: admin123
```

**Admin Capabilities:**

- Full CRUD on all products (including other sellers')
- View & manage all users (change roles, delete)
- View & update all orders (change status)
- View dashboard statistics

### Buyer Account (Register Yourself)

1. Visit http://localhost:5174/register
2. Fill in your details
3. Role is automatically set to "buyer"
4. Login and start shopping!

### Seller Account (Admin Promotion Required)

1. Register as buyer first
2. Login as admin
3. Go to Admin Dashboard → Users tab
4. Change that user's role to "seller"
5. User can now access seller dashboard

## Testing the Features

### 1-Minute Test (Admin)

1. Open http://localhost:5174/login
2. Login with admin@example.com / admin123
3. You'll see 4 tabs: Statistics, Users, Products, Orders
4. Click each tab - all data loads (may be empty initially)
5. Try adding a product in Products tab
6. Try changing a user's role in Users tab

### 2-Minute Test (Buyer Flow)

1. Open http://localhost:5174/register
2. Create account (e.g., buyer@test.com / test123)
3. Login → redirected to Buyer Dashboard
4. You'll see 8 pre-seeded products (iPhone, MacBook, etc.)
5. Add items to cart, adjust quantities
6. Click "Cart" button, fill shipping address
7. Place order ✓
8. Check Orders tab to see your order

### 2-Minute Test (Seller Flow)

1. Admin promotes a user to "seller" role
2. That user logs in
3. Sees "My Products" tab only
4. Click "+ Add Product"
5. Fill form, create product
6. Product appears in grid
7. Can edit or delete own products
8. Cannot see other sellers' products

## Key Files to Review

### Backend

- [`backend/src/model/Order.js`](backend/src/model/Order.js) - Order model with buyerId and product associations
- [`backend/src/model/Product.js`](backend/src/model/Product.js) - Product model with sellerId
- [`backend/src/controller/productController.js`](backend/src/controller/productController.js) - Product CRUD with sellerId auto-set
- [`backend/src/controller/orderController.js`](backend/src/controller/orderController.js) - Order creation with stock reduction
- [`backend/src/controller/adminController.js`](backend/src/controller/adminController.js) - Admin endpoints for users, products, orders
- [`backend/src/middleware/auth.js`](backend/src/middleware/auth.js) - Role-based middleware

### Frontend

- [`frontend/src/pages/AdminDashboard.tsx`](frontend/src/pages/AdminDashboard.tsx) - Full admin interface
- [`frontend/src/pages/SellerDashboard.tsx`](frontend/src/pages/SellerDashboard.tsx) - Seller product management
- [`frontend/src/pages/BuyerDashboard.tsx`](frontend/src/pages/BuyerDashboard.tsx) - Buyer shopping & checkout
- [`frontend/src/components/Sidebar.tsx`](frontend/src/components/Sidebar.tsx) - Role-based navigation
- [`frontend/src/context/AuthContext.tsx`](frontend/src/context/AuthContext.tsx) - Authentication state
- [`frontend/src/utils/api.ts`](frontend/src/utils/api.ts) - API client with error handling

## Common Issues & Solutions

### "Cannot add to cart - out of stock"

**Cause:** Product stock is 0
**Fix:** Admin or seller must increase stock in product edit

### "Order not placed - insufficient stock"

**Cause:** Another buyer purchased the last item
**Fix:** Reduce quantity or choose different product

### "Access denied" when accessing /admin

**Cause:** Not logged in as admin
**Fix:** Login with admin credentials

### "Port already in use"

**Fix:** Servers auto-switch to next available port (frontend: 5174+, backend: 3000+)

## Database Schema

All tables created by `setup-database.sql`:

- **users** - id, name, email, password, role
- **products** - id, name, description, price, stock, category, image, sellerId (FK)
- **orders** - id, buyerId (FK), totalAmount, status, shipping fields
- **order_items** - id, orderId (FK), productId (FK), quantity, price

Foreign keys with CASCADE delete ensure data integrity.

## API Quick Reference

### Authentication

```
POST /api/auth/register  { name, email, password } → creates buyer
POST /api/auth/login     { email, password } → returns { token, user }
```

### Products

```
GET    /api/products              → all products (public)
POST   /api/products              → create (seller/admin)
GET    /api/products/my-products  → seller's products only
PUT    /api/products/:id          → update (owner/admin)
DELETE /api/products/:id          → delete (owner/admin)
```

### Orders

```
POST /api/orders  { products: [{productId, quantity}], shippingAddress } → create order
GET  /api/orders  → buyer's orders only
```

### Admin

```
GET  /api/admin/stats     → statistics
GET  /api/admin/users     → all users
PUT  /api/admin/users/:id/role  → change role
DELETE /api/admin/users/:id     → delete user
GET  /api/admin/orders    → all orders with details
GET  /api/admin/products  → all products
```

## Next Steps

1. **Test Buyer Flow**: Register buyer, browse 8 pre-seeded products, add to cart, place order
2. **Test Admin Flow**: Login as admin, view stats, manage users (promote to seller), update order statuses
3. **Test Seller Flow**: Promote a user to seller, have them add/edit/delete products
4. **Edge Cases**: Try ordering more than stock, editing other sellers' products, etc.
5. **Add More Products**: Use admin or seller dashboard to add your own products

## Documentation

- **TESTING_GUIDE.md** - Comprehensive testing scenarios and checklists
- **IMPLEMENTATION_SUMMARY.md** - Full technical details of implementation
- **DEPLOYMENT.md** - Production deployment instructions

---

**All systems operational. Start testing at http://localhost:5174** 🎉
