
import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "node:crypto";
import { Resend } from "resend";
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

export const requestPasswordReset = async (req: Request, res: Response) => {
  const email = req.body?.email;
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ message: "A valid email address is required" });
  }
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ message: "Password reset email is not configured" });
  }

  try {
    const user = await UserModel.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(200).json({
        message: "If an account exists for that email, a reset link has been sent.",
      });
    }

    const token = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    user.set({
      passwordResetToken: tokenHash,
      passwordResetExpiresAt: new Date(Date.now() + 60 * 60 * 1000),
    });
    await user.save();

    const frontendUrl = process.env.FRONTEND_URL?.split(",")[0]?.trim();
    if (!frontendUrl) {
      return res.status(503).json({ message: "Password reset URL is not configured" });
    }
    const resetUrl = new URL("/pages/reset-password", frontendUrl);
    resetUrl.searchParams.set("token", token);
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev",
      to: user.email,
      subject: "Reset your LaundryMarket password",
      html: `<p>Use this link to reset your password. It expires in one hour.</p><p><a href="${resetUrl.toString()}">Reset password</a></p>`,
    });
    if (error) {
      console.error("Password reset email could not be sent:", error);
      return res.status(502).json({ message: "Could not send password reset email" });
    }

    return res.status(200).json({
      message: "If an account exists for that email, a reset link has been sent.",
    });
  } catch (error) {
    console.error("Password reset request failed:", error);
    return res.status(500).json({ message: "Could not request password reset" });
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  const { token, password } = req.body ?? {};
  if (typeof token !== "string" || !/^[a-f\d]{64}$/i.test(token)) {
    return res.status(400).json({ message: "A valid reset token is required" });
  }
  if (typeof password !== "string" || password.length < 8) {
    return res.status(400).json({ message: "Password must be at least 8 characters" });
  }

  try {
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await UserModel.findOne({
      passwordResetToken: tokenHash,
      passwordResetExpiresAt: { $gt: new Date() },
    }).select("+passwordResetToken +passwordResetExpiresAt");
    if (!user) {
      return res.status(400).json({ message: "Reset link is invalid or expired" });
    }

    user.password = passwordHash;
    user.set({
      passwordResetToken: undefined,
      passwordResetExpiresAt: undefined,
    });
    await user.save();
    return res.status(200).json({ message: "Password reset successfully. Please sign in." });
  } catch (error) {
    console.error("Password reset failed:", error);
    return res.status(500).json({ message: "Could not reset password" });
  }
};