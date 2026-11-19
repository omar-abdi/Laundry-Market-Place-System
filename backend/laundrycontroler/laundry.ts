import type { Request, Response } from "express";
import mongoose from "mongoose";
import LaundryModel from "../laundryModal/laundry.modal.ts";

export const registerLaundry = async (req: Request, res: Response) => {
  const { laundryName, phone, email, address, description, avatar, status } =
    req.body;

  if (!laundryName || !phone || !email || !address) {
    return res.status(400).json({
      message: "laundryName, phone, email, and address are required",
    });
  }

  try {
    const laundry = await LaundryModel.create({
      laundryName,
      phone,
      email,
      address,
      description,
      avatar,
      status,
    });

    return res.status(201).json({
      message: "Laundry registered successfully",
      laundry,
    });
  } catch (error) {
    console.error("Laundry registration failed:", error);
    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: "Server error" });
  }
};

export const getAllLaundries = async (_req: Request, res: Response) => {
  try {
    const laundries = await LaundryModel.find();
    return res.status(200).json({ laundries });
  } catch (error) {
    console.error("Fetching laundries failed:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getLaundryById = async (req: Request, res: Response) => {
  const { laundryId } = req.params;

  if (!mongoose.isObjectIdOrHexString(laundryId)) {
    return res.status(400).json({ message: "Invalid laundry ID" });
  }

  try {
    const laundry = await LaundryModel.findById(laundryId);
    if (!laundry) {
      return res.status(404).json({ message: "Laundry not found" });
    }
    return res.status(200).json({ laundry });
  } catch (error) {
    console.error("Fetching laundry failed:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const updateLaundry = async (req: Request, res: Response) => {
  const { laundryId } = req.params;

  if (!mongoose.isObjectIdOrHexString(laundryId)) {
    return res.status(400).json({ message: "Invalid laundry ID" });
  }

  const allowedFields = [
    "laundryName",
    "phone",
    "email",
    "address",
    "description",
    "avatar",
    "status",
  ];
  const updates = Object.fromEntries(
    allowedFields
      .filter((field) => req.body[field] !== undefined)
      .map((field) => [field, req.body[field]]),
  );

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ message: "Provide at least one field to update" });
  }

  try {
    const laundry = await LaundryModel.findByIdAndUpdate(laundryId, updates, {
      new: true,
      runValidators: true,
    });
    if (!laundry) {
      return res.status(404).json({ message: "Laundry not found" });
    }
    return res.status(200).json({
      message: "Laundry updated successfully",
      laundry,
    });
  } catch (error) {
    console.error("Updating laundry failed:", error);
    if (
      error instanceof mongoose.Error.ValidationError ||
      error instanceof mongoose.Error.CastError
    ) {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: "Server error" });
  }
};