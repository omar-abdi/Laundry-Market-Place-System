import mongoose from "mongoose";

export const orderStatuses = [
  "pending",
  "accepted",
  "in_progress",
  "ready",
  "completed",
  "cancelled",
] as const;

export type OrderStatus = (typeof orderStatuses)[number];
export type OrderPriceType = "per_item" | "per_kg" | "fixed";

type Order = {
  customerId: mongoose.Types.ObjectId;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  laundryId: mongoose.Types.ObjectId;
  serviceId: mongoose.Types.ObjectId;
  serviceName: string;
  serviceImageUrl?: string;
  serviceDescription?: string;
  price: number;
  priceType: OrderPriceType;
  quantity: number;
  totalPrice: number;
  scheduledAt: Date;
  notes?: string;
  assignedEmployeeId?: mongoose.Types.ObjectId;
  assignedEmployeeName?: string;
  status: OrderStatus;
};

const orderSchema = new mongoose.Schema<Order>(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, required: true, trim: true, lowercase: true },
    customerPhone: { type: String, required: true, trim: true },
    deliveryAddress: { type: String, required: true, trim: true },
    laundryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Laundry",
      required: true,
      index: true,
    },
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
    serviceName: { type: String, required: true, trim: true },
    serviceImageUrl: { type: String, trim: true, maxlength: 2048 },
    serviceDescription: { type: String, trim: true, maxlength: 1000 },
    price: { type: Number, required: true, min: 0 },
    priceType: {
      type: String,
      enum: ["per_item", "per_kg", "fixed"],
      required: true,
    },
    quantity: {
       type: Number, 
       required: true,
        min: 0.01 },
    totalPrice: {
       type: Number, 
       required: true, 
       min: 0 },
    scheduledAt: { type: Date, required: true },
    notes: { type: String, trim: true, maxlength: 1000 },
    // Kaydi magaca si order-ku u muujiyo cidda loo xilsaaray xitaa haddii employee dambe la tirtiro.
    assignedEmployeeId: { type: mongoose.Schema.Types.ObjectId, ref: "Employee" },
    assignedEmployeeName: { type: String, trim: true, maxlength: 100 },
    status: {
      type: String,
      enum: orderStatuses,
      default: "pending",
      required: true,
    },
  },
  { timestamps: true }
);

orderSchema.index({ customerId: 1, createdAt: -1 });
orderSchema.index({ laundryId: 1, status: 1, createdAt: -1 });

const OrderModel = mongoose.model<Order>("Order", orderSchema);

export default OrderModel;
