
import type { Request, Response } from "express";
import mongoose from "mongoose";
import LaundryModel from "../laundryModal/laundry.modal.ts";
import OwnerModel from "../ownerModal/owner.ts";

// Register Laundry
export const registerLaundry = async (req: Request, res: Response) => {
  try {
    const laundry = await LaundryModel.create(req.body);

    return res.status(201).json({
      message: "Laundry registered successfully",
      laundry,
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

// Get All Laundries
export const getAllLaundries = async (_req: Request, res: Response) => {
  try {
    const laundries = await LaundryModel.find().populate("ownerId");

    return res.status(200).json({ laundries });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

// Get Laundry By ID
export const getLaundryById = async (req: Request, res: Response) => {
  try {
    const { laundryId } = req.params;

    if (!mongoose.isValidObjectId(laundryId)) {
      return res.status(400).json({ message: "Invalid Laundry ID" });
    }

    const laundry = await LaundryModel.findById(laundryId).populate("ownerId");;

    if (!laundry) {
      return res.status(404).json({ message: "Laundry not found" });
    }

    return res.status(200).json({ laundry });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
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
      { new: true, runValidators: true }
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





// Register Owner + Laundry
export const registerLaundryWithOwner = async (
  req: Request,
  res: Response
) => {
  const session = await mongoose.startSession();

  try {
    const { owner, laundry } = req.body;

    // Validate Owner data
    if (
      !owner?.fullName ||
      !owner?.phone ||
      !owner?.address ||
      !owner?.city
    ) {
      return res.status(400).json({
        message: "Owner name, phone, address and city are required",
      });
    }

    // Validate Laundry data
    if (
      !laundry?.laundryName ||
      !laundry?.phone ||
      !laundry?.email ||
      !laundry?.address
    ) {
      return res.status(400).json({
        message: "Laundry name, phone, email and address are required",
      });
    }

    let registeredOwner;
    let registeredLaundry;

    await session.withTransaction(async () => {
      // Generate Owner ID and Owner Code
      const ownerId = new mongoose.Types.ObjectId();

      const ownerCode = `OWN-${ownerId.toString().toUpperCase()}`;

      // Create Owner
      const newOwner = new OwnerModel({
        _id: ownerId,
        ownerCode,
        fullName: owner.fullName,
        phone: owner.phone,
        email: owner.email || undefined,
        gender: owner.gender,
        address: owner.address,
        city: owner.city,
        country: owner.country || "Somalia",
      });

      await newOwner.save({ session });

      // Create Laundry and connect it to Owner
      const newLaundry = new LaundryModel({
        laundryName: laundry.laundryName,
        phone: laundry.phone,
        email: laundry.email,
        address: laundry.address,
        description: laundry.description,
        avatar: laundry.avatar,
        ownerId: newOwner._id,
      });

      await newLaundry.save({ session });

      registeredOwner = newOwner;
      registeredLaundry = newLaundry;
    });

    return res.status(201).json({
      message: "Owner and Laundry registered successfully",
      owner: registeredOwner,
      laundry: registeredLaundry,
    });

  } catch (error: unknown) {
    if (
      error instanceof mongoose.Error.ValidationError
    ) {
      return res.status(400).json({
        message: error.message,
      });
    }

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return res.status(409).json({
        message: "Owner email or code already exists",
      });
    }

    console.error("Failed to register Owner and Laundry:", error);

    return res.status(500).json({
      message: "Server error",
    });

  } finally {
    await session.endSession();
  }
};
