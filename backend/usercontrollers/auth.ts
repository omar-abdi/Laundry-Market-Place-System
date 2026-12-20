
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
    return res.status(401).json({ message: "Authentication required" });
  }

  const { username, email, phone, address, gender  , avatar} = req.body;

  try {
    const user = await UserModel.findByIdAndUpdate(
      req.userId,
      { username, email, phone, address, gender, avatar },
      {
        returnDocument: "after",
        runValidators: true,
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};