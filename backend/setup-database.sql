-- ============================================
-- E-Commerce API Database Setup (MySQL)
-- ============================================

-- Step 1: Create the database
CREATE DATABASE IF NOT EXISTS ecommerce_api
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ecommerce_api;

-- Step 2: Create users table
CREATE TABLE IF NOT EXISTS users (
    id CHAR(36) NOT NULL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);

-- Step 3: Create products table
CREATE TABLE IF NOT EXISTS products (
    id CHAR(36) NOT NULL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
    stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
    category VARCHAR(255) NOT NULL,
    image VARCHAR(255) DEFAULT '',
    sellerId CHAR(36) NOT NULL,
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (sellerId) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_seller ON products(sellerId);

-- Step 4: Create orders table
CREATE TABLE IF NOT EXISTS orders (
    id CHAR(36) NOT NULL PRIMARY KEY,
    totalAmount DECIMAL(10, 2) NOT NULL CHECK (totalAmount >= 0),
    status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') NOT NULL DEFAULT 'pending',
    shippingStreet VARCHAR(255) DEFAULT '',
    shippingCity VARCHAR(255) DEFAULT '',
    shippingState VARCHAR(255) DEFAULT '',
    shippingZipCode VARCHAR(20) DEFAULT '',
    shippingCountry VARCHAR(255) DEFAULT '',
    buyerId CHAR(36) NOT NULL,
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (buyerId) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_orders_buyer ON orders(buyerId);
CREATE INDEX idx_orders_status ON orders(status);

-- Step 5: Create order_items table (junction table for orders <-> products)
CREATE TABLE IF NOT EXISTS order_items (
    id CHAR(36) NOT NULL PRIMARY KEY,
    orderId CHAR(36) NOT NULL,
    productId CHAR(36) NOT NULL,
    quantity INT NOT NULL CHECK (quantity >= 1),
    price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE
);

CREATE INDEX idx_order_items_order ON order_items(orderId);
CREATE INDEX idx_order_items_product ON order_items(productId);

-- ============================================
-- Optional: Insert sample data for testing
-- ============================================

-- Sample admin user (password: "password123" - hash will be done by the app)
-- Use the /api/auth/register endpoint to create users with hashed passwords

-- ============================================
-- Verify tables were created
-- ============================================
SELECT 'Tables created successfully!' AS Status;
SHOW TABLES;