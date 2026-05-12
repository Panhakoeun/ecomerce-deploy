import express from "express";
import {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
} from "../controller/orderController.js";
import { authMiddleware, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validationMiddleware.js";
import { createOrderSchema } from "../validation/orderValidation.js";

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  authorize("user"),
  validate(createOrderSchema),
  createOrder,
);
router.get("/", authMiddleware, authorize("user"), getOrders);
router.get("/:id", authMiddleware, getOrderById);
router.put(
  "/:id/status",
  authMiddleware,
  authorize("admin"),
  updateOrderStatus,
);

export default router;
