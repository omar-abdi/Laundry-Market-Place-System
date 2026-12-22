import type { Request, Response } from "express";
import NotificationModel from "../NotificationModel/notification.ts";

// Macmiilku wuxuu arki karaa ogeysiisyada dalabyadiisa oo keliya.
export const getMyOrderNotifications = async (
  req: Request,
  res: Response
): Promise<void> => {
  // Jooji codsiga haddii macmiilku aanu soo gelin.
  if (!req.userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  try {
    // Soo qaado ogeysiisyada ku xidhan userId-ga macmiilka.
    const notifications = await NotificationModel.find({ customerUserId: req.userId })
      // U kala hormari si ogeysiiska ugu dambeeyay marka hore u muuqdo.
      .sort({ createdAt: -1 })
      // Soo celi ugu badnaan 30 ogeysiis.
      .limit(30)
      // Soo xulo keliya xogta boggu u baahan yahay.
      .select("type title message orderId readAt createdAt");

    // U dir ogeysiisyada macmiilka jawaabta API-ga.
    res.status(200).json({ notifications });
  } catch (error) {
    console.error("Failed to load customer order notifications:", error);
    res.status(500).json({ message: "Could not load notifications" });
  }
};
