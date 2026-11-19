import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import UserModel from "../userModels/user.ts";

export const getCurrentUser = async (req: Request, res: Response) => {
  if (!req.userId) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const user = await UserModel.findById(req.userId).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ user });
  } catch (error) {
    console.error("Failed to get current user:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const updateCurrentUser = async (req: Request, res: Response) => {
  if (!req.userId) {
    return res.status(401).json({ message: "Authentication required" });
  }

  const { Name, email, password } = req.body;
  const updates: { Name?: string; email?: string; password?: string } = {};

  if (Name !== undefined) {
    if (typeof Name !== "string" || !Name.trim()) {
      return res.status(400).json({ message: "Name must not be empty" });
    }
    updates.Name = Name.trim();
  }

  if (email !== undefined) {
    if (
      typeof email !== "string" ||
      !email.includes("@") ||
      !email.includes(".")
    ) {
      return res.status(400).json({ message: "Invalid email format" });
    }
    updates.email = email.trim().toLowerCase();
  }

  if (password !== undefined) {
    if (typeof password !== "string" || password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters long" });
    }
  }

  if (Name === undefined && email === undefined && password === undefined) {
    return res.status(400).json({ message: "No profile fields to update" });
  }

  try {
    if (password !== undefined) {
      updates.password = await bcrypt.hash(password, 10);
    }

    const user = await UserModel.findByIdAndUpdate(req.userId, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ user });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return res.status(409).json({ message: "Email is already in use" });
    }

    console.error("Failed to update current user:", error);
    return res.status(500).json({ message: "Server error" });
  }
};


export const changePassword = async (req: Request, res: Response) => {
  if (!req.userId) {
    return res.status(401).json({ message: "Authentication required" });
  }

  const { currentPassword, newPassword } = req.body;

  if (
    typeof currentPassword !== "string" ||
    typeof newPassword !== "string"
  ) {
    return res.status(400).json({ message: "Invalid password format" });
  }

  if (newPassword.length < 6) {
    return res
      .status(400)
      .json({ message: "New password must be at least 6 characters long" });
  }

  if (currentPassword === newPassword) {
    return res.status(400).json({
      message: "New password must be different from current password",
    });
  }

  try {
    const user = await UserModel.findById(req.userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isPasswordCorrect = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(400).json({
        message: "Current password is incorrect",
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);

    await user.save();

    return res.status(200).json({
      message: "Password changed successfully",
    });
  } catch (error) {
    console.error("Failed to change password:", error);

    return res.status(500).json({ message: "Server error" });
  }
};
