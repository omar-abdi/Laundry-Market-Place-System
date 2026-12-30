
import type { Request, Response } from "express";
import mongoose from "mongoose";
import ownerModel from "../ownerModal/owner.ts";
import laundryModel from "../laundryModal/laundry.modal.ts";
import EmployeeModel from "../empolyee.modal/emp.modal.ts";
import ServiceModel from "../ServiceModel/service.ts";
import OrderModel from "../OrderModel/order.ts";
// Get My Owner Profile
export const getMyOwnerProfile = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    const owner = await ownerModel
      .findOne({ userId })
      .select("-__v")
      .populate("userId", "username email isActive createdAt avatar");

    if (!owner) {
      return res.status(404).json({
        message: "Owner profile not found",
      });
    }

    return res.status(200).json({
      message: "Owner profile retrieved successfully",
      owner,
    });

  } catch (error) {
    console.error("Get owner profile error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};


// Get My Laundry
export const getMyLaundry = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    const owner = await ownerModel.findOne({
      userId,
      status: "active",
    });

    if (!owner) {
      return res.status(404).json({
        message: "Active owner profile not found",
      });
    }

    const laundry = await laundryModel
      .findOne({ ownerId: owner._id })
      .select("-__v");

    if (!laundry) {
      return res.status(404).json({
        message: "Laundry not found",
      });
    }

    return res.status(200).json({
      message: "Laundry retrieved successfully",
      laundry,
    });

  } catch (error) {
    console.error("Get my laundry error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

// Allow an active owner to update the basic details of their own laundry only.
export const updateMyLaundry = async (req: Request, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const owner = await ownerModel.findOne({ userId: req.userId, status: "active" });
    if (!owner) {
      return res.status(404).json({ message: "Active owner profile not found" });
    }

    const laundry = await laundryModel.findOne({ ownerId: owner._id });
    if (!laundry) {
      return res.status(404).json({ message: "Laundry not found" });
    }

    const allowedFields = ["laundryName", "phone", "email", "address", "description", "avatar", "pickupStartTime", "pickupEndTime"] as const;
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        laundry.set(field, req.body[field]);
      }
    }
    if (req.body.pickupDays !== undefined) {
      if (
        !Array.isArray(req.body.pickupDays) ||
        req.body.pickupDays.length === 0 ||
        req.body.pickupDays.some((day: unknown) => !Number.isInteger(day) || day < 0 || day > 6)
      ) {
        return res.status(400).json({ message: "Choose at least one valid pickup day" });
      }
      laundry.set("pickupDays", [...new Set(req.body.pickupDays)]);
    }

    const pickupStartTime = req.body.pickupStartTime ?? laundry.pickupStartTime;
    const pickupEndTime = req.body.pickupEndTime ?? laundry.pickupEndTime;
    if (
      typeof pickupStartTime !== "string" ||
      typeof pickupEndTime !== "string" ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(pickupStartTime) ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(pickupEndTime) ||
      pickupStartTime >= pickupEndTime
    ) {
      return res.status(400).json({ message: "Pickup closing time must be after opening time" });
    }

    await laundry.save();
    return res.status(200).json({ message: "Laundry updated successfully", laundry });
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({ message: error.message });
    }
    console.error("Update my laundry error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};


// Get Owner Dashboard Summary
export const getOwnerDashboardSummary = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    const owner = await ownerModel.findOne({
      userId,
      status: "active",
    });

    if (!owner) {
      return res.status(404).json({
        message: "Active owner profile not found",
      });
    }

    const laundry = await laundryModel
      .findOne({ ownerId: owner._id })
      .select("laundryName phone email address status");

    if (!laundry) {
      return res.status(404).json({
        message: "Laundry not found",
      });
    }

    // Saddexda tiro waxaa hal mar looga soo tirinayaa xogta owner-kan iyo laundry-giisa.
    const [totalEmployees, totalOrders, totalServices] = await Promise.all([
      EmployeeModel.countDocuments({ ownerId: owner._id }),
      OrderModel.countDocuments({ laundryId: laundry._id }),
      ServiceModel.countDocuments({ laundryId: laundry._id }),
    ]);

    return res.status(200).json({
      message: "Dashboard summary retrieved successfully",
      owner: {
        fullName: owner.fullName,
        ownerCode: owner.ownerCode,
        status: owner.status,
      },
      laundry: {
        id: laundry._id,
        laundryName: laundry.laundryName,
        phone: laundry.phone,
        email: laundry.email,
        address: laundry.address,
        status: laundry.status,
      },
      totals: {
        totalEmployees,
        totalOrders,
        totalServices,
      },
    });

  } catch (error) {
    console.error("Get dashboard summary error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};
