import mongoose from "mongoose";

export type OwnerNotificationType = "new_order";

type Notification = {
  ownerUserId: mongoose.Types.ObjectId;
  laundryId: mongoose.Types.ObjectId;
  orderId: mongoose.Types.ObjectId;
  type: OwnerNotificationType;
  title: string;
  message: string;
  readAt?: Date;
};

const notificationSchema = new mongoose.Schema<Notification>(
  {
    ownerUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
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
    type: { type: String, enum: ["new_order"], required: true },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    readAt: { type: Date },
  },
  { timestamps: true }
);

notificationSchema.index({ ownerUserId: 1, createdAt: -1 });
notificationSchema.index({ ownerUserId: 1, readAt: 1 });

const NotificationModel = mongoose.model<Notification>(
  "Notification",
  notificationSchema
);

export default NotificationModel;
