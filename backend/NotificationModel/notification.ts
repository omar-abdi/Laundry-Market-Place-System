import mongoose from "mongoose";

export type NotificationType = "new_order" | "order_status";

type Notification = {
  ownerUserId?: mongoose.Types.ObjectId;
  customerUserId?: mongoose.Types.ObjectId;
  laundryId: mongoose.Types.ObjectId;
  orderId: mongoose.Types.ObjectId;
  type: NotificationType;
  title: string;
  message: string;
  readAt?: Date;
};

const notificationSchema = new mongoose.Schema<Notification>(
  {
    ownerUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    // Customer-ka waxaa lagu aqoonsadaa userId-ga si status notifications-ku ugu xirmaan account-kiisa.
    customerUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    laundryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Laundry",
      required: true,
      index: true,
    },
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    type: { type: String, enum: ["new_order", "order_status"], required: true },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    readAt: { type: Date },
  },
  { timestamps: true }
);

notificationSchema.index({ ownerUserId: 1, createdAt: -1 });
notificationSchema.index({ ownerUserId: 1, readAt: 1 });
notificationSchema.index({ customerUserId: 1, createdAt: -1 });

const NotificationModel = mongoose.model<Notification>(
  "Notification",
  notificationSchema
);

export default NotificationModel;
