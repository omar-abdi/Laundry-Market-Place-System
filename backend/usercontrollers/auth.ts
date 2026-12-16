
import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import UserModel from "../userModels/user.ts";

// Get Current User
export const getCurrentUser = async (req: Request, res: Response) => {
  if (!req.userId) {
    return res.status(401).json({
      message: "Authentication required",
    });
  }

  try {
    const user = await UserModel.findById(req.userId).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({ user });
  } catch (error) {
    console.error("Failed to get current user:", error);
    return res.status(500).json({
      message: "Server error",
    });
  }
};

// Update Current User
export const updateCurrentUser = async (req: Request, res: Response) => {
  if (!req.userId) {
    return res.status(401).json({
      message: "Authentication required",
    });
  }

  const { Name, email, phone, address, gender } = req.body;
  const updates: {
    Name?: string;
    email?: string;
    phone?: string;
    address?: string;
    gender?: "male" | "female" | "other";
  } = {};

  if (Name !== undefined) {
    if (typeof Name !== "string" || !Name.trim()) {
      return res.status(400).json({
        message: "Name must not be empty",
      });
    }

    updates.Name = Name.trim();
  }

  if (email !== undefined) {
    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      return res.status(400).json({
        message: "Invalid email format",
      });
    }

    updates.email = email.trim().toLowerCase();
  }

  if (phone !== undefined) {
    if (typeof phone !== "string" || !phone.trim()) {
      return res.status(400).json({ message: "Phone must not be empty" });
    }
    updates.phone = phone.trim();
  }

  if (address !== undefined) {
    if (typeof address !== "string" || !address.trim()) {
      return res.status(400).json({ message: "Address must not be empty" });
    }
    updates.address = address.trim();
  }

  if (gender !== undefined) {
    if (gender !== "male" && gender !== "female" && gender !== "other") {
      return res.status(400).json({ message: "Gender must be male, female, or other" });
    }
    updates.gender = gender;
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      message: "No profile fields to update",
    });
  }

  try {
    const user = await UserModel.findByIdAndUpdate(
      req.userId,
      updates,
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return res.status(409).json({
        message: "Email is already in use",
      });
    }

    console.error("Failed to update current user:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};
