-- Migration: Update roles from buyer/seller/admin to user/admin
USE ecommerce_api;

-- Step 1: Update existing buyer and seller roles to 'user'
UPDATE users SET role = 'user' WHERE role IN ('buyer', 'seller');

-- Step 2: Alter the ENUM column to only allow 'user' and 'admin'
ALTER TABLE users MODIFY COLUMN role ENUM('user', 'admin') NOT NULL DEFAULT 'user';

SELECT 'Migration complete! Roles updated to user/admin.' AS Status;
SELECT role, COUNT(*) as count FROM users GROUP BY role;
