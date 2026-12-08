
import mongoose from "mongoose";

type Owner = {
  ownerCode: string;
  userId: mongoose.Types.ObjectId;
  fullName: string;
  phone: string;
  email?: string;
  gender?: "male" | "female";
  address: string;
  city: string;
  country: string;
  status: "active" | "inactive";
};

const ownerSchema = new mongoose.Schema<Owner>(
  {
    userId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User",
  required: true,
  unique: true,
  immutable: true,
},
    ownerCode: {
      type: String,
      unique: true,
      required: true,
      trim: true,
      immutable: true,
    },

    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      sparse: true,
      unique: true,
    },

    gender: {
      type: String,
      enum: ["male", "female"],
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    country: {
      type: String,
      required: true,
      default: "Somalia",
      trim: true,
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  { timestamps: true }
);

const OwnerModel = mongoose.model<Owner>("Owner", ownerSchema);

export default OwnerModel;
