import type { Request, Response } from "express";
import mongoose from "mongoose";
import ServiceModel, { type ServicePriceType, type ServiceStatus } from "../ServiceModel/service.ts";
import LaundryModel from "../laundryModal/laundry.modal.ts";
import OwnerModel from "../ownerModal/owner.ts";

const priceTypes: ServicePriceType[] = ["per_item", "per_kg", "fixed"];
const serviceStatuses: ServiceStatus[] = ["active", "inactive"];

const getOwnerLaundry = async (userId: string) => {
  const owner = await OwnerModel.findOne({ userId, status: "active" });
  if (!owner) return { error: "owner" as const };

  const laundry = await LaundryModel.findOne({ ownerId: owner._id });
  if (!laundry) return { error: "laundry" as const };

  return { laundry } as const;
};

const sendOwnerError = (
  res: Response,
  error: "owner" | "laundry"
) => {
  if (error === "owner") {
    res.status(403).json({ message: "Active owner access required" });
  } else {
    res.status(404).json({ message: "Laundry not found" });
  }
};

const isValidServiceId = (id: unknown): id is string =>
  typeof id === "string" && mongoose.Types.ObjectId.isValid(id);

// Public: users can see active services from active laundries.
export const getAllServices = async (req: Request, res: Response): Promise<void> => {
  try {
    const laundryId = req.query.laundryId;

    if (laundryId !== undefined) {
      if (typeof laundryId !== "string" || !mongoose.Types.ObjectId.isValid(laundryId)) {
        res.status(400).json({ message: "Invalid laundry ID" });
        return;
      }

      const laundry = await LaundryModel.exists({ _id: laundryId, status: "active" });
      if (!laundry) {
        res.status(200).json({ services: [] });
        return;
      }

      const services = await ServiceModel.find({ laundryId, status: "active" }).sort({ serviceName: 1 });
      res.status(200).json({ services });
      return;
    }

    const activeLaundryIds = await LaundryModel.distinct("_id", { status: "active" });
    const activeLaundryIdSet = new Set(activeLaundryIds.map(String));
    const services = await ServiceModel.find({ status: "active" }).sort({ serviceName: 1 });
    res.status(200).json({
      services: services.filter((service) => activeLaundryIdSet.has(service.laundryId.toString())),
    });
  } catch (error) {
    console.error("Failed to load services:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Public: users can open one active service.
export const getServiceById = async (req: Request, res: Response): Promise<void> => {
  const serviceId = req.params.serviceId;
  if (!isValidServiceId(serviceId)) {
    res.status(400).json({ message: "Invalid service ID" });
    return;
  }

  try {
    const service = await ServiceModel.findOne({ _id: serviceId, status: "active" });
    if (!service) {
      res.status(404).json({ message: "Service not found" });
      return;
    }

    const laundry = await LaundryModel.exists({ _id: service.laundryId, status: "active" });
    if (!laundry) {
      res.status(404).json({ message: "Service not found" });
      return;
    }

    res.status(200).json({ service });
  } catch (error) {
    console.error("Failed to load service:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Owner only: returns all statuses for the signed-in owner's services.
export const getMyServices = async (req: Request, res: Response): Promise<void> => {
  const userId = req.userId;
  if (!userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  try {
    const result = await getOwnerLaundry(userId);
    if ("error" in result) {
      sendOwnerError(res, result.error);
      return;
    }

    const services = await ServiceModel.find({ laundryId: result.laundry._id }).sort({ createdAt: -1 });
    res.status(200).json({ services });
  } catch (error) {
    console.error("Failed to load owner's services:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Owner only: creates a service for the signed-in owner's laundry.
export const createService = async (req: Request, res: Response): Promise<void> => {
  const userId = req.userId;
  if (!userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  try {
    const result = await getOwnerLaundry(userId);
    if ("error" in result) {
      sendOwnerError(res, result.error);
      return;
    }

    const { serviceName, description, imageUrl, price, priceType } = req.body;
    if (typeof serviceName !== "string" || !serviceName.trim()) {
      res.status(400).json({ message: "Service name is required" });
      return;
    }
    if (description !== undefined && typeof description !== "string") {
      res.status(400).json({ message: "Description must be text" });
      return;
    }
    if (imageUrl !== undefined && (typeof imageUrl !== "string" || (imageUrl && !/^https?:\/\//i.test(imageUrl)))) {
      res.status(400).json({ message: "Image URL must be a valid HTTP URL" });
      return;
    }
    if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
      res.status(400).json({ message: "Price must be a non-negative number" });
      return;
    }
    if (typeof priceType !== "string" || !priceTypes.includes(priceType as ServicePriceType)) {
      res.status(400).json({ message: "Price type must be per_item, per_kg, or fixed" });
      return;
    }

    const service = await ServiceModel.create({
      laundryId: result.laundry._id,
      serviceName: serviceName.trim(),
      ...(typeof description === "string" ? { description: description.trim() } : {}),
      ...(typeof imageUrl === "string" && imageUrl.trim() ? { imageUrl: imageUrl.trim() } : {}),
      price,
      priceType: priceType as ServicePriceType,
      status: "active",
    });

    res.status(201).json({ message: "Service created successfully", service });
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      res.status(400).json({ message: "Please check the service information" });
      return;
    }
    console.error("Failed to create service:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Owner only: updates fields on a service belonging to the signed-in owner.
export const updateService = async (req: Request, res: Response): Promise<void> => {
  const userId = req.userId;
  const serviceId = req.params.serviceId;
  if (!userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }
  if (!isValidServiceId(serviceId)) {
    res.status(400).json({ message: "Invalid service ID" });
    return;
  }

  try {
    const result = await getOwnerLaundry(userId);
    if ("error" in result) {
      sendOwnerError(res, result.error);
      return;
    }

    const { serviceName, description, imageUrl, price, priceType, status } = req.body;
    const updates: {
      serviceName?: string;
      description?: string;
      imageUrl?: string;
      price?: number;
      priceType?: ServicePriceType;
      status?: ServiceStatus;
    } = {};

    if (serviceName !== undefined) {
      if (typeof serviceName !== "string" || !serviceName.trim()) {
        res.status(400).json({ message: "Service name cannot be empty" });
        return;
      }
      updates.serviceName = serviceName.trim();
    }
    if (description !== undefined) {
      if (typeof description !== "string") {
        res.status(400).json({ message: "Description must be text" });
        return;
      }
      updates.description = description.trim();
    }
    if (imageUrl !== undefined) {
      if (typeof imageUrl !== "string" || (imageUrl && !/^https?:\/\//i.test(imageUrl))) {
        res.status(400).json({ message: "Image URL must be a valid HTTP URL" });
        return;
      }
      updates.imageUrl = imageUrl.trim();
    }
    if (price !== undefined) {
      if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
        res.status(400).json({ message: "Price must be a non-negative number" });
        return;
      }
      updates.price = price;
    }
    if (priceType !== undefined) {
      if (typeof priceType !== "string" || !priceTypes.includes(priceType as ServicePriceType)) {
        res.status(400).json({ message: "Price type must be per_item, per_kg, or fixed" });
        return;
      }
      updates.priceType = priceType as ServicePriceType;
    }
    if (status !== undefined) {
      if (typeof status !== "string" || !serviceStatuses.includes(status as ServiceStatus)) {
        res.status(400).json({ message: "Status must be active or inactive" });
        return;
      }
      updates.status = status as ServiceStatus;
    }
    if (Object.keys(updates).length === 0) {
      res.status(400).json({ message: "Provide at least one field to update" });
      return;
    }

    const service = await ServiceModel.findOneAndUpdate(
      { _id: serviceId, laundryId: result.laundry._id },
      updates,
      { returnDocument: "after", runValidators: true }
    );
    if (!service) {
      res.status(404).json({ message: "Service not found" });
      return;
    }

    res.status(200).json({ message: "Service updated successfully", service });
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      res.status(400).json({ message: "Please check the service information" });
      return;
    }
    console.error("Failed to update service:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Owner only: deletes a service belonging to the signed-in owner.
export const deleteService = async (req: Request, res: Response): Promise<void> => {
  const userId = req.userId;
  const serviceId = req.params.serviceId;
  if (!userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }
  if (!isValidServiceId(serviceId)) {
    res.status(400).json({ message: "Invalid service ID" });
    return;
  }

  try {
    const result = await getOwnerLaundry(userId);
    if ("error" in result) {
      sendOwnerError(res, result.error);
      return;
    }

    const service = await ServiceModel.findOneAndDelete({
      _id: serviceId,
      laundryId: result.laundry._id,
    });
    if (!service) {
      res.status(404).json({ message: "Service not found" });
      return;
    }

    res.status(200).json({ message: "Service deleted successfully" });
  } catch (error) {
    console.error("Failed to delete service:", error);
    res.status(500).json({ message: "Server error" });
  }
};
