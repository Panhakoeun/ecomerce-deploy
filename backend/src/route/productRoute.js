import express from "express";
import {
  createProduct,
  getProducts,
  getMyProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} from "../controller/productController.js";
import { authMiddleware, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validationMiddleware.js";
import { createProductSchema } from "../validation/productValidation.js";

const router = express.Router();

// Admins manage products that are shown on the customer shop page.
router.post(
  "/",
  authMiddleware,
  authorize("admin"),
  validate(createProductSchema),
  createProduct,
);
// Anyone can view products
router.get("/", getProducts);
// Authenticated users can view their own products
router.get("/my-products", authMiddleware, getMyProducts);
// Anyone can view a single product
router.get("/:id", getProductById);
router.put("/:id", authMiddleware, authorize("admin"), updateProduct);
router.delete("/:id", authMiddleware, authorize("admin"), deleteProduct);

export default router;
