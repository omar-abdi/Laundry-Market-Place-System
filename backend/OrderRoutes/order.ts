import { Router } from "express";
import authMiddleware from "../Middleware/auth.ts";
import {
  createOrder,
  assignOrderEmployee,
  getLaundryOrders,
  getMyOrders,
  markOrderPaid,
  updateMyOrder,
  updateOrderStatus,
} from "../OrderController/order.ts";
import { getMyOrderNotifications } from "../NotificationController/customerNotifications.ts";

const router = Router();

router.post("/", authMiddleware, createOrder);
// Customer notifications-ka waxaa la soo qaadaa route-kan authenticated-ka ah.
router.get("/my/notifications", authMiddleware, getMyOrderNotifications);
router.get("/my", authMiddleware, getMyOrders);
router.patch("/:orderId/customer", authMiddleware, updateMyOrder);
router.get("/owner", authMiddleware, getLaundryOrders);
router.patch("/:orderId/status", authMiddleware, updateOrderStatus);
router.patch("/:orderId/employee", authMiddleware, assignOrderEmployee);
router.patch("/:orderId/payment", authMiddleware, markOrderPaid);

export default router;
