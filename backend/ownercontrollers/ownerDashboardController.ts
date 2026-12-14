
import type { Request, Response } from "express";
import ownerModel from "../ownerModal/owner.ts";
import laundryModel from "../laundryModal/laundry.modal.ts";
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
      .populate("userId", "username email isActive createdAt");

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
    });

  } catch (error) {
    console.error("Get dashboard summary error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};
