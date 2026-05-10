# E-Commerce System - Testing Guide

## System Overview

A complete role-based e-commerce platform with three user types:

- **Admin**: Full system control (users, products, orders, stats)
- **Seller**: Manage own products only
- **Buyer**: Browse products, add to cart, place orders

## Prerequisites

- MySQL database running
- Backend server running on http://localhost:3000
- Frontend dev server running on http://localhost:5174

## Quick Start

### 1. Database Setup

```bash
mysql -u root -p < backend/setup-database.sql
```

### 2. Start Backend

```bash
cd backend
npm install
cp .env.example .env  # Edit with your DB credentials
npm run seed          # Creates admin user
npm run dev           # Runs on port 3000
```

### 3. Start Frontend

```bash
cd frontend
npm install
npm run dev           # Runs on port 5174 (proxies /api to backend)
```

## Testing Workflows

### ✅ Admin Flow

**Login:**

- Email: `admin@example.com`
- Password: `admin123`

**Features to Test:**

1. **Statistics Tab** - View total users, products, orders, revenue
2. **Users Tab** - View all users, change roles (buyer/seller/admin), delete users
3. **Products Tab** - Add, edit, delete any product (including other sellers' products)
4. **Orders Tab** - View all orders, update order status (pending → processing → shipped → delivered/cancelled)

**Expected Behavior:**

- Admin can access all tabs
- Can promote/demote any user
- Can delete any user except self
- Can edit/delete any product
- Order status updates reflect immediately

---

### ✅ Seller Flow

**Setup:**

1. Login as admin
2. Go to Users tab
3. Change a user's role from "buyer" to "seller"
4. Logout

**Login as Seller:**

- Use the promoted seller account credentials

**Features to Test:**

1. **My Products Tab** - View only your products
2. **Add Product** - Create new product (sellerId auto-set to your ID)
3. **Edit Product** - Modify your own products only
4. **Delete Product** - Remove your products

**Expected Behavior:**

- Seller can ONLY see/edit/delete their own products
- Cannot access admin panel
- Cannot view/manage orders (buyers only)
- Product form includes all fields: name, description, price, stock, category, image URL

---

### ✅ Buyer Flow

**Register:**

- Click "Create Account"
- Fill in name, email, password
- Role is automatically set to "buyer" (cannot choose)

**Login as Buyer:**

- Use registered credentials

**Features to Test:**

1. **Products Grid** - Browse all products from all sellers
2. **Add to Cart** - Click button on any product (stock check)
3. **Cart Modal** - View cart, adjust quantities, remove items
4. **Checkout** - Enter shipping address (street, city, state, ZIP, country)
5. **Place Order** - Creates order, reduces product stock
6. **View Orders** - Navigate to Orders page to see purchase history

**Expected Behavior:**

- Buyer sees all products regardless of seller
- Cannot add out-of-stock items to cart
- Cart persists during session
- Order placement validates stock availability
- Stock decreases after successful order
- Shipping address required for checkout
- Can only view own orders

---

## API Endpoints Verification

### Authentication

- `POST /api/auth/register` - Creates buyer only
- `POST /api/auth/login` - Returns JWT + user object
- `GET /api/auth/profile` - Protected route

### Products

- `GET /api/products` - Public, includes seller info
- `POST /api/products` - Auth required (seller/admin)
- `GET /api/products/my-products` - Auth required (seller only)
- `PUT /api/products/:id` - Auth required (owner/admin)
- `DELETE /api/products/:id` - Auth required (owner/admin)

### Orders

- `POST /api/orders` - Auth required (buyer/admin), reduces stock
- `GET /api/orders` - Auth required (buyer only - own orders)
- `GET /api/orders/:id` - Auth required (buyer/admin)
- `PUT /api/orders/:id/status` - Auth required (admin only)

### Admin

- `GET /api/admin/stats` - Auth required (admin only)
- `GET /api/admin/users` - Auth required (admin only)
- `DELETE /api/admin/users/:id` - Auth required (admin only)
- `PUT /api/admin/users/:id/role` - Auth required (admin only)
- `GET /api/admin/orders` - Auth required (admin only)
- `GET /api/admin/products` - Auth required (admin only)

---

## Database Schema Verification

### Tables

1. **users** - id, name, email, password, role (buyer/seller/admin)
2. **products** - id, name, description, price, stock, category, image, sellerId (FK)
3. **orders** - id, buyerId (FK), totalAmount, status, shipping fields
4. **order_items** - id, orderId (FK), productId (FK), quantity, price

### Associations

- User → hasMany → Products (as seller)
- User → hasMany → Orders (as buyer)
- Product → belongsTo → User (seller)
- Order → belongsTo → User (buyer)
- Order → hasMany → OrderItems
- Order ↔ belongsToMany ↔ Product (through OrderItems)

---

## Common Test Scenarios

### Scenario 1: Complete Buyer Journey

1. Register as buyer
2. Login → redirected to /buyer
3. Browse products (verify seller names visible)
4. Add 2+ products to cart
5. Open cart, adjust quantities
6. Enter shipping address
7. Place order
8. Verify order appears in Orders tab
9. Check product stock decreased

### Scenario 2: Seller Product Management

1. Admin promotes user to seller
2. Seller logs in
3. Clicks "+ Add Product"
4. Fills form with valid data
5. Product appears in grid
6. Clicks "Edit" on product
7. Modifies price/stock
8. Saves changes
9. Deletes product
10. Verifies product removed

### Scenario 3: Admin Order Management

1. Create test order as buyer
2. Login as admin
3. Go to Orders tab
4. Verify order shows buyer name, email, items, total
5. Change status from "pending" to "shipped"
6. Verify status updates

### Scenario 4: Role-Based Access Control

1. Try to access /admin as buyer → redirects to /login
2. Try to access /seller as buyer → redirects to /login
3. Seller tries to access /admin → denied
4. Buyer tries to POST /products → 403 Forbidden
5. Admin can access all routes

---

## Known Working Configurations

### Backend (.env)

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=ecommerce_api
PORT=3000
JWT_SECRET=your-secret-key-change-this
```

### Frontend (vite.config.ts)

```typescript
server: {
  port: 5173,
  proxy: {
    "/api": {
      target: "http://localhost:3000",
      changeOrigin: true,
    },
  },
}
```

---

## Troubleshooting

### Issue: "Cannot find module" errors

**Solution:** Run `npm install` in both backend and frontend directories

### Issue: MySQL connection failed

**Solution:** Verify MySQL is running, check credentials in backend/.env

### Issue: Port already in use

**Solution:** Kill process on port (frontend: 5173, backend: 3000) or Vite will auto-select next available

### Issue: Orders not showing in admin

**Solution:** Ensure Order model has `buyerId` field and belongsToMany association with Product

### Issue: Products not appearing

**Solution:** Check that sellerId is being set (productController.js line 24)

---

## Security Notes

1. **Registration**: Public registration creates buyer only (hardcoded in Register.tsx)
2. **JWT**: Tokens stored in localStorage (consider httpOnly cookies for production)
3. **Password Hashing**: bcrypt with salt (10 rounds) in authController
4. **Authorization**: All protected routes check `req.user.role` from JWT
5. **SQL Injection**: Prevented by Sequelize ORM parameterized queries
6. **XSS**: React auto-escapes, no innerHTML usage

---

## Performance Notes

- **Pagination**: Not implemented (load all data). Consider adding for production.
- **Caching**: No caching layer. Consider Redis for frequent queries.
- **Image Optimization**: Images loaded from URLs only (no upload handling).
- **Stock Validation**: Checked at order creation (race condition possible under high concurrency - consider DB-level constraints or transactions).

---

## Success Criteria ✅

- [x] Admin can login and access all management features
- [x] Seller can login and manage own products only
- [x] Buyer can login, browse, cart, and checkout
- [x] All pages compile without JSX/TypeScript errors
- [x] Backend API responds correctly to all endpoints
- [x] Database associations work (Order includes buyer and products)
- [x] Role-based access control enforced on all routes
- [x] UI is responsive and user-friendly
- [x] Stock management works (decreases on order)
- [x] Order status workflow functional

---

## Next Steps for Production

1. Add pagination for products/orders/users lists
2. Implement product image upload (Cloudinary/S3)
3. Add email notifications (order confirmation, status updates)
4. Implement proper error logging (Sentry/Winston)
5. Add request rate limiting
6. Write unit and integration tests
7. Add search and filtering for products
8. Implement product categories navigation
9. Add buyer order history with details
10. Create seller dashboard with sales analytics
