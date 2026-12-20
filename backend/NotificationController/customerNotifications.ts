import type { Request, Response } from "express";
import NotificationModel from "../NotificationModel/notification.ts";

// Customer-ku wuxuu arki karaa oo keliya ogeysiisyada order-yadiisa.
export const getMyOrderNotifications = async (
  req: Request,
  res: Response
): Promise<void> => {
  if (!req.userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  try {
    const notifications = await NotificationModel.find({ customerUserId: req.userId })
      .sort({ createdAt: -1 })
      .limit(30)
      .select("type title message orderId readAt createdAt");

    res.status(200).json({ notifications });
  } catch (error) {
    console.error("Failed to load customer order notifications:", error);
    res.status(500).json({ message: "Could not load notifications" });
  }
};
