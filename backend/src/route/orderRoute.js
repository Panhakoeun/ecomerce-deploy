import express from "express";
import {
  capturePayPalOrder,
  createPayPalOrder,
  createOrder,
  getPayPalConfig,
  getOrders,
  getOrderById,
  updateOrderStatus,
} from "../controller/orderController.js";
import { authMiddleware, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validationMiddleware.js";
import {
  createOrderSchema,
  paypalOrderSchema,
} from "../validation/orderValidation.js";

const router = express.Router();

router.get("/paypal-config", authMiddleware, authorize("user"), getPayPalConfig);
router.post(
  "/paypal-order",
  authMiddleware,
  authorize("user"),
  validate(paypalOrderSchema),
  createPayPalOrder,
);
router.post(
  "/paypal-order/:paypalOrderId/capture",
  authMiddleware,
  authorize("user"),
  capturePayPalOrder,
);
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
