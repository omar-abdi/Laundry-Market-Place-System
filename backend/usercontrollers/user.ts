
import UserModel from "../userModels/user.ts";
import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import generateToken from "../utilats/token.ts";
import OwnerModel from "../ownerModal/owner.ts";
import LaundryModel from "../laundryModal/laundry.modal.ts";
import OrderModel from "../OrderModel/order.ts";

// Register User

export const registerUser = async (req: Request, res: Response) => {
  const { username, email, password, phone, address, gender  } = req.body;

  try {
    // Check required fields
    if (!username || !email || !password) {
      return res.status(400).json({
        message: "Please provide all required fields",
      });
    }

    // Check existing user
    const existingUser = await UserModel.findOne({
      email: email.trim().toLowerCase(),
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already exists",
      });
    }

    // Check password length
    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    if (phone !== undefined && (typeof phone !== "string" || !phone.trim())) {
      return res.status(400).json({ message: "Phone must not be empty" });
    }
    if (address !== undefined && (typeof address !== "string" || !address.trim())) {
      return res.status(400).json({ message: "Address must not be empty" });
    }
    if (gender !== undefined && gender !== "male" && gender !== "female" && gender !== "other") {
      return res.status(400).json({ message: "Gender must be male, female, or other" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await UserModel.create({
      username: username.trim(),
      email: email.trim().toLowerCase(),
      // Privileges are never accepted from public signup input.
      isAdmin: false,
      password: hashedPassword,
      ...(typeof phone === "string" ? { phone: phone.trim() } : {}),
      ...(typeof address === "string" ? { address: address.trim() } : {}),
      ...(gender !== undefined ? { gender } : {}),
    });

    return res.status(201).json({
      message: "User registered successfully",
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        address: user.address,
        gender: user.gender,
        isAdmin: user.isAdmin,
        isActive: user.isActive,
      },
    });

  } catch (error: any) {
    console.error(error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};


// Login User

export const loginUser = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({
        message: "Please provide both email and password",
      });
    }

    const user = await UserModel.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: "Account is inactive",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password || ""
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    // Generate token - unchanged
    const token = generateToken(user._id.toString(), res);

    return res.status(200).json({
      token,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        address: user.address,
        gender: user.gender,
        isAdmin: user.isAdmin,
        isActive: user.isActive,
      },
      message: "User logged in successfully",
    });

  } catch (error: any) {
    console.error(error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};


// Logout User
export const logoutUser = (req: Request, res: Response) => {
  res.clearCookie("token");

  res.status(200).json({
    message: "User logged out successfully",
  });
};

// Get All Users
export const getAllUsers = async (_req: Request, res: Response) => {
  try {
    const allUsers = await UserModel.find().select("-password");

    res.status(200).json({
      users: allUsers,
    });

  } catch (error: any) {
    console.error(error);
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Get User By ID
export const getUserById = async (req: Request, res: Response) => {
  try {
    const user = await UserModel.findById(req.params.userId).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({ user });
  } catch (error: any) {
    console.error(error);
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Delete User
export const deleteUser = async (req: Request, res: Response) => {
  const { userId } = req.params;

  try {
    if (!userId || !/^[a-f\d]{24}$/i.test(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }
    if (userId === req.userId) {
      return res.status(400).json({ message: "You cannot delete your own account here" });
    }
    const user = await UserModel.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (user.isAdmin) {
      const activeAdmins = await UserModel.countDocuments({ isAdmin: true, isActive: true });
      if (user.isActive && activeAdmins <= 1) {
        return res.status(409).json({ message: "The last active admin cannot be deleted" });
      }
    }

    await UserModel.findByIdAndDelete(userId);

    res.status(200).json({
      message: "User deleted successfully",
      userId,
    });

  } catch (error: any) {
    console.error(error);
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Update User
export const updateUser = async (req: Request, res: Response) => {
  const { userId } = req.params;
  const { username, email, phone, address, isActive } = req.body;

  try {
    if (!userId || !/^[a-f\d]{24}$/i.test(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }
    if (username !== undefined && (typeof username !== "string" || !username.trim())) {
      return res.status(400).json({ message: "Username is required" });
    }
    if (email !== undefined && (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))) {
      return res.status(400).json({ message: "A valid email is required" });
    }
    if (phone !== undefined && typeof phone !== "string") {
      return res.status(400).json({ message: "Phone must be text" });
    }
    if (address !== undefined && typeof address !== "string") {
      return res.status(400).json({ message: "Address must be text" });
    }
    if (isActive !== undefined && typeof isActive !== "boolean") {
      return res.status(400).json({ message: "Status must be active or inactive" });
    }
    const updates: { username?: string; email?: string; phone?: string; address?: string; isActive?: boolean } = {};
    if (username !== undefined) updates.username = username.trim();
    if (email !== undefined) updates.email = email.trim().toLowerCase();
    if (phone !== undefined) updates.phone = phone.trim();
    if (address !== undefined) updates.address = address.trim();
    if (isActive !== undefined) updates.isActive = isActive;
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "Provide at least one user field to update" });
    }
    if (userId === req.userId && isActive === false) {
      return res.status(400).json({ message: "You cannot deactivate your own account here" });
    }
    const currentUser = await UserModel.findById(userId);
    if (!currentUser) return res.status(404).json({ message: "User not found" });
    if (currentUser.isAdmin && currentUser.isActive && isActive === false) {
      const activeAdmins = await UserModel.countDocuments({ isAdmin: true, isActive: true });
      if (activeAdmins <= 1) return res.status(409).json({ message: "The last active admin cannot be deactivated" });
    }

    const updatedUser = await UserModel.findByIdAndUpdate(
      userId,
      updates,
      { returnDocument: "after", runValidators: true }
    ).select("-password");

    res.status(200).json({
      message: "User updated successfully",
      user: updatedUser,
    });

  } catch (error: any) {
    if (error?.code === 11000) return res.status(409).json({ message: "Email already exists" });
    if (error?.name === "ValidationError") return res.status(400).json({ message: "Please check the user information" });
    console.error(error);
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

export const getAdminDashboardSummary = async (_req: Request, res: Response) => {
  try {
    const [totalUsers, activeUsers, totalOwners, activeOwners, totalLaundries, activeLaundries, totalOrders, completedOrders, cancelledOrders, revenue] = await Promise.all([
      UserModel.countDocuments(),
      UserModel.countDocuments({ isActive: true }),
      OwnerModel.countDocuments(),
      OwnerModel.countDocuments({ status: "active" }),
      LaundryModel.countDocuments(),
      LaundryModel.countDocuments({ status: "active" }),
      OrderModel.countDocuments(),
      OrderModel.countDocuments({ status: "completed" }),
      OrderModel.countDocuments({ status: "cancelled" }),
      OrderModel.aggregate([
        { $match: { status: "completed", paymentStatus: "paid" } },
        { $group: { _id: null, total: { $sum: "$totalPrice" } } },
      ]),
    ]);

    return res.status(200).json({
      users: { total: totalUsers, active: activeUsers },
      owners: { total: totalOwners, active: activeOwners },
      laundries: { total: totalLaundries, active: activeLaundries },
      orders: { total: totalOrders, completed: completedOrders, cancelled: cancelledOrders },
      paidRevenueUsd: revenue[0]?.total ?? 0,
    });
  } catch (error) {
    console.error("Failed to load admin dashboard summary:", error);
    return res.status(500).json({ message: "Could not load admin dashboard" });
  }
};
