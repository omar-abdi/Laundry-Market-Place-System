import type { Request, Response } from "express";
import mongoose from "mongoose";
import ownerModel from "../ownerModal/owner.ts";

// Register Owner
export const registerOwner = async (req: Request, res: Response) => {
  try {
    const owner = await ownerModel.create(req.body);

    return res.status(201).json({
      message: "Owner registered successfully",
      owner,
    });
  } catch (error) {
    console.error("Failed to register owner:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// Get All Owners
export const getAllOwners = async (_req: Request, res: Response) => {
  try {
    const owners = await ownerModel.find();

    return res.status(200).json({ owners });
  } catch (error) {
    console.error("Failed to get owners:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// Get Owner By ID
export const getOwnerById = async (req: Request, res: Response) => {
  const { ownerId } = req.params;

  if (!mongoose.isValidObjectId(ownerId)) {
    return res.status(400).json({ message: "Invalid Owner ID" });
  }

  try {
    const owner = await ownerModel.findById(ownerId);

    if (!owner) {
      return res.status(404).json({ message: "Owner not found" });
    }

    return res.status(200).json({ owner });
  } catch (error) {
    console.error("Failed to get owner:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// Update Owner
export const updateOwner = async (req: Request, res: Response) => {
  const { ownerId } = req.params;

  if (!mongoose.isValidObjectId(ownerId)) {
    return res.status(400).json({ message: "Invalid Owner ID" });
  }

  try {
    const owner = await ownerModel.findByIdAndUpdate(ownerId, req.body, {
      new: true,
      runValidators: true,
    });

    if (!owner) {
      return res.status(404).json({ message: "Owner not found" });
    }

    return res.status(200).json({
      message: "Owner updated successfully",
      owner,
    });
  } catch (error) {
    console.error("Failed to update owner:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
