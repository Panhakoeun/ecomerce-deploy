import express from "express";
import { register, login, getProfile } from "../controller/authController.js";
import { authMiddleware } from "../middleware/auth.js";
import { validate } from "../middleware/validationMiddleware.js";
import { registerSchema, loginSchema } from "../validation/authValidation.js";

const router = express.Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.get("/profile", authMiddleware, getProfile);

export default router;
