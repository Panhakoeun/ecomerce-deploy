import express from "express";
import {
  getAllUsers,
  getAllProducts,
  getAllOrders,
  deleteUser,
  updateUserRole,
  getDashboardStats,
} from "../controller/adminController.js";
import { authMiddleware, authorize } from "../middleware/auth.js";

const router = express.Router();

router.get("/stats", authMiddleware, authorize("admin"), getDashboardStats);
router.get("/users", authMiddleware, authorize("admin"), getAllUsers);
router.delete("/users/:id", authMiddleware, authorize("admin"), deleteUser);
router.put(
  "/users/:id/role",
  authMiddleware,
  authorize("admin"),
  updateUserRole,
);
router.get("/products", authMiddleware, authorize("admin"), getAllProducts);
router.get("/orders", authMiddleware, authorize("admin"), getAllOrders);

export default router;
