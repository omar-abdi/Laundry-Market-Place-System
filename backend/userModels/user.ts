import mongoose from "mongoose";

type User = {
  username: string;
  email: string;
  password: string;
  phone?: string;
  address?: string;
  gender?: "male" | "female" | "other";
  isAdmin: boolean;
  isActive: boolean;
  avatar?: string;
  passwordResetToken?: string;
  passwordResetExpiresAt?: Date;
};

const userSchema = new mongoose.Schema<User>(
  {
    username: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    phone: {
      type: String,
      trim: true,
    },

    address: {
      type: String,
      trim: true,
    },

    gender: {
      type: String,
      enum: ["male", "female", "other"],
    },

    isAdmin: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    avatar: {
      type: String,
      trim: true,
    },

    passwordResetToken: {
      type: String,
      select: false,
    },

    passwordResetExpiresAt: {
      type: Date,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

const UserModel = mongoose.model<User>("User", userSchema);

export default UserModel;
