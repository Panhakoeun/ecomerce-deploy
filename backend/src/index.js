import express from "express";
import cors from "cors";
import dotenv from "dotenv";

// Import models before connecting to DB so associations are set up
import "./model/User.js";
import "./model/Product.js";
import "./model/Order.js";
import "./model/OrderItem.js";

import connectDB from "./config/db.js";

import authRoute from "./route/authRoute.js";
import productRoute from "./route/productRoute.js";
import orderRoute from "./route/orderRoute.js";
import adminRoute from "./route/adminRoute.js";

dotenv.config();
connectDB();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoute);
app.use("/api/products", productRoute);
app.use("/api/orders", orderRoute);
app.use("/api/admin", adminRoute);

// Health check
app.get("/", (req, res) => {
  res.json({ message: "E-commerce API is running" });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Server error:", err);
  res
    .status(500)
    .json({ message: "Internal Server Error", error: err.message });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
