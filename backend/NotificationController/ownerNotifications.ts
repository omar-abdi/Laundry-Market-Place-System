import type { Request, Response } from "express";
import mongoose from "mongoose";
import NotificationModel from "../NotificationModel/notification.ts";
import OwnerModel from "../ownerModal/owner.ts";

// Soo bandhig ogeysiisyada owner-ka hadda soo galay.
export const getOwnerNotifications = async (
  req: Request,
  res: Response
): Promise<void> => {
  // Jooji haddii userId-ga login-ka aanu jirin.
  if (!req.userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  try {
    // Hubi in user-kan leeyahay owner firfircoon.
    const owner = await OwnerModel.findOne({ userId: req.userId, status: "active" });
    if (!owner) {
      res.status(403).json({ message: "Active owner access required" });
      return;
    }

    // Isla mar ahaantaana soo qaado ogeysiisyada iyo tirada aan la akhrin.
    const [notifications, unreadCount] = await Promise.all([
      // Soo bandhig 50-ka ogeysiis ee ugu dambeeyay, kuwa cusubna kor dhig.
      NotificationModel.find({ ownerUserId: req.userId })
        .sort({ createdAt: -1 })
        .limit(50)
        .select("type title message orderId laundryId readAt createdAt"),
      // Tirso ogeysiisyada owner-ka ee aan weli la calaamadin in la akhriyay.
      NotificationModel.countDocuments({ ownerUserId: req.userId, readAt: null }),
    ]);

    res.status(200).json({ notifications, unreadCount });
  } catch (error) {
    console.error("Failed to load owner notifications:", error);
    res.status(500).json({ message: "Could not load notifications" });
  }
};

// Calaamadi ogeysiis owner-ka u gaar ah inuu akhriyay.
export const markOwnerNotificationRead = async (
  req: Request,
  res: Response
): Promise<void> => {
  if (!req.userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  // Aqoonsiga ogeysiiska ka qaado URL-ka.
  const notificationId = req.params.notificationId;
  // Hubi in aqoonsigu yahay MongoDB ObjectId sax ah.
  if (!mongoose.isValidObjectId(notificationId)) {
    res.status(400).json({ message: "Invalid notification ID" });
    return;
  }

  try {
    // Hubi in qofka codsanaya uu yahay owner firfircoon.
    const owner = await OwnerModel.findOne({ userId: req.userId, status: "active" });
    if (!owner) {
      res.status(403).json({ message: "Active owner access required" });
      return;
    }

    // Cusboonaysii ogeysiis aan la akhrin oo user-kan u gaar ah oo keliya.
    const notification = await NotificationModel.findOneAndUpdate(
      { _id: notificationId, ownerUserId: req.userId, readAt: null },
      // Ku qor waqtiga hadda si loo ogaado goorta la akhriyay.
      { $set: { readAt: new Date() } },
      { returnDocument: "after" }
    ).select("type title message orderId laundryId readAt createdAt");

    if (!notification) {
      res.status(404).json({ message: "Unread notification not found" });
      return;
    }

    res.status(200).json({ notification });
  } catch (error) {
    console.error("Failed to mark owner notification as read:", error);
    res.status(500).json({ message: "Could not update notification" });
  }
};
