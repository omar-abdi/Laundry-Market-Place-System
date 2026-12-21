import type { Request, Response } from "express";
import mongoose from "mongoose";
import ownerModel from "../ownerModal/owner.ts";


// Register Owner
export const registerOwner = async (req: Request, res: Response) => {
  try {
    const {
      userId,
      fullName,
      phone,
      email,
      gender,
      address,
      city,
      country,
      status,
      ownerCode,
    } = req.body;

    if(!fullName || !phone || !email || !address || !city) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const existingOwner = await ownerModel.findOne({ email: email.trim().toLowerCase() });
    if (existingOwner) {
      return res.status(400).json({ message: "Owner with this email already exists" });
    }

    const owner = await ownerModel.create({
      userId,
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim().toLowerCase(),
      ownerCode: ownerCode.trim(),
      gender,
      address: address.trim(),
      city: city.trim(),
      country: country ? country.trim() : "Somalia",
      status: status || "active",
    });

    return res.status(201).json({
      message: "Owner registered successfully",
      owner,
    });
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({ message: error.message });
    }
    console.error("Failed to register owner:", error);
    return res.status(500).json({ message: "Server error" });
  } 

}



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
      returnDocument: "after",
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
