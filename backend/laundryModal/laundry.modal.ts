
import mongoose from "mongoose";

type Laundry = {
  laundryName: string;
  phone: string;
  ownerId: mongoose.Types.ObjectId;
  email: string;
  address: string;
  description?: string;
  avatar?: string;
  status: "active" | "inactive";
};

const laundrySchema = new mongoose.Schema<Laundry>(
  {
    laundryName: {
      type: String,
      required: true,
    },

    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Owner",
      required: true,
      immutable: true,
      index: true,
    },

    phone: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
    },

    address: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      required: false,
    },

    avatar: {
      type: String,
      required: false,
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  { timestamps: true }
);

const LaundryModel = mongoose.model<Laundry>("Laundry", laundrySchema);

export default LaundryModel;
