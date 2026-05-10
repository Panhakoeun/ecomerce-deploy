import express from "express";
import {
    getAllUsers,
    getAllProducts,
    getAllOrders,
    deleteUser,
    updateUserRole,
    getDashboardStats
} from "../controller/adminController.js";
import { authMiddleware, adminMiddleware } from "../middleware/auth.js";

const router = express.Router();

router.get('/stats', authMiddleware, adminMiddleware, getDashboardStats);
router.get('/users', authMiddleware, adminMiddleware, getAllUsers);
router.delete('/users/:id', authMiddleware, adminMiddleware, deleteUser);
router.put('/users/:id/role', authMiddleware, adminMiddleware, updateUserRole);
router.get('/products', authMiddleware, adminMiddleware, getAllProducts);
router.get('/orders', authMiddleware, adminMiddleware, getAllOrders);

export default router;
