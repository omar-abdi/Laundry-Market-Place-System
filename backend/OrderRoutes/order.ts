import { Router } from "express";
import authMiddleware from "../Middleware/auth.ts";
import {
  createOrder,
  getLaundryOrders,
  getMyOrders,
  updateOrderStatus,
} from "../OrderController/order.ts";

const router = Router();

router.post("/", authMiddleware, createOrder);
router.get("/my", authMiddleware, getMyOrders);
router.get("/owner", authMiddleware, getLaundryOrders);
router.patch("/:orderId/status", authMiddleware, updateOrderStatus);

export default router;
