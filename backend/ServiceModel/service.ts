import mongoose from "mongoose";

export type ServicePriceType = "per_item" | "per_kg" | "fixed";
export type ServiceStatus = "active" | "inactive";

export type Service = {
  laundryId: mongoose.Types.ObjectId;
  serviceName: string;
  description?: string;
  imageUrl?: string;
  price: number;
  priceType: ServicePriceType;
  status: ServiceStatus;
};

const serviceSchema = new mongoose.Schema<Service>(
  {
    laundryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Laundry",
      required: true,
      immutable: true,
      index: true,
    },
    serviceName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    imageUrl: {
      type: String,
      trim: true,
      maxlength: 2048,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    priceType: {
      type: String,
      enum: ["per_item", "per_kg", "fixed"],
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  { timestamps: true }
);

const ServiceModel = mongoose.model<Service>("Service", serviceSchema);

export default ServiceModel;
