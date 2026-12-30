
import type { Request, Response } from "express";
import mongoose from "mongoose";
import LaundryModel from "../laundryModal/laundry.modal.ts";
import OwnerModel from "../ownerModal/owner.ts";

// Register Laundry
export const registerLaundry = async (req: Request, res: Response) => {
  try {
    const {
      laundryName,
      ownerId,
      phone,
      email,
      address,
      description,
      avatar,
      status,
    } = req.body;

    if (!mongoose.isValidObjectId(ownerId)) {
      return res.status(400).json({ message: "Valid ownerId is required" });
    }

    const owner = await OwnerModel.findById(ownerId);
    if (!owner) {
      return res.status(404).json({ message: "Owner not found" });
    }

    const laundry = await LaundryModel.create({
      laundryName,
      ownerId: owner._id,
      phone,
      email,
      address,
      description,
      avatar,
      status,
    });

    return res.status(201).json({
      message: "Laundry registered successfully",
      laundry: await laundry.populate("ownerId"),
    });
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({ message: error.message });
    }
    console.error("Failed to register laundry:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// Get All Laundries
export const getAllLaundries = async (_req: Request, res: Response) => {
  try {
    const laundries = await LaundryModel.find({ status: "active" }).select("laundryName phone email address description avatar status createdAt");

    return res.status(200).json({ laundries });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

// Get Laundry By ID

export const getLaundryById = async (req: Request, res: Response) => {
  try {
    const { laundryId } = req.params;

    // Validate Laundry ID
    if (!mongoose.isValidObjectId(laundryId)) {
      return res.status(400).json({
        message: "Invalid Laundry ID",
      });
    }

    // Find active laundry and populate owner information
    const laundry = await LaundryModel.findOne({
      _id: laundryId,
      status: "active",
    })
      .select(
        "laundryName phone email address description avatar status createdAt ownerId pickupDays pickupStartTime pickupEndTime"
      )
      .populate({
        path: "ownerId",
        select: "fullName phone email address city country",
        match: { status: "active" },
      });

    // Check laundry existence
    if (!laundry) {
      return res.status(404).json({
        message: "Laundry not found",
      });
    }

    return res.status(200).json({
      laundry,
    });

  } catch (error) {
    console.error("Get Laundry By ID Error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};


// Update Laundry
export const updateLaundry = async (req: Request, res: Response) => {
  try {
    const { laundryId } = req.params;

    if (!mongoose.isValidObjectId(laundryId)) {
      return res.status(400).json({ message: "Invalid Laundry ID" });
    }
    const laundry = await LaundryModel.findByIdAndUpdate(
      laundryId,
      req.body,
      { returnDocument: "after", runValidators: true }
    );

    if (!laundry) {
      return res.status(404).json({ message: "Laundry not found" });
    }

    return res.status(200).json({
      message: "Laundry updated successfully",
      laundry,
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

// Delete Laundry
export const deleteLaundry = async (req: Request, res: Response) => {
  try {
    const { laundryId } = req.params;

    if (!mongoose.isValidObjectId(laundryId)) {
      return res.status(400).json({ message: "Invalid Laundry ID" });
    }

    const laundry = await LaundryModel.findByIdAndDelete(laundryId);

    if (!laundry) {
      return res.status(404).json({ message: "Laundry not found" });
    }

    return res.status(200).json({
      message: "Laundry deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};






