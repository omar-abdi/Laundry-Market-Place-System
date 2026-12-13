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
      trim: true,
    },

    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Owner",
      required: true,
      unique: true,
      immutable: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    avatar: {
      type: String,
      trim: true,
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

const LaundryModel = mongoose.model<Laundry>("Laundry", laundrySchema);

export default LaundryModel;