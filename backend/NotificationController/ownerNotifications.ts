import type { Request, Response } from "express";
import mongoose from "mongoose";
import NotificationModel from "../NotificationModel/notification.ts";
import OwnerModel from "../ownerModal/owner.ts";

export const getOwnerNotifications = async (
  req: Request,
  res: Response
): Promise<void> => {
  if (!req.userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  try {
    const owner = await OwnerModel.findOne({ userId: req.userId, status: "active" });
    if (!owner) {
      res.status(403).json({ message: "Active owner access required" });
      return;
    }

    const [notifications, unreadCount] = await Promise.all([
      NotificationModel.find({ ownerUserId: req.userId })
        .sort({ createdAt: -1 })
        .limit(50)
        .select("type title message orderId laundryId readAt createdAt"),
      NotificationModel.countDocuments({ ownerUserId: req.userId, readAt: null }),
    ]);

    res.status(200).json({ notifications, unreadCount });
  } catch (error) {
    console.error("Failed to load owner notifications:", error);
    res.status(500).json({ message: "Could not load notifications" });
  }
};

export const markOwnerNotificationRead = async (
  req: Request,
  res: Response
): Promise<void> => {
  if (!req.userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  const notificationId = req.params.notificationId;
  if (!mongoose.isValidObjectId(notificationId)) {
    res.status(400).json({ message: "Invalid notification ID" });
    return;
  }

  try {
    const owner = await OwnerModel.findOne({ userId: req.userId, status: "active" });
    if (!owner) {
      res.status(403).json({ message: "Active owner access required" });
      return;
    }

    const notification = await NotificationModel.findOneAndUpdate(
      { _id: notificationId, ownerUserId: req.userId, readAt: null },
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
