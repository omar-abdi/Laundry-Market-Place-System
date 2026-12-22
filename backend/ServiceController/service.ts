import type { Request, Response } from "express";
import mongoose from "mongoose";
import ServiceModel, { type ServicePriceType, type ServiceStatus } from "../ServiceModel/service.ts";
import LaundryModel from "../laundryModal/laundry.modal.ts";
import OwnerModel from "../ownerModal/owner.ts";

// Noocyada qiimaha ee adeegga la oggol yahay.
const priceTypes: ServicePriceType[] = ["per_item", "per_kg", "fixed"];
// Xaaladaha adeegga ee database-ku aqbalo.
const serviceStatuses: ServiceStatus[] = ["active", "inactive"];

// Ku raadi laundry-ga la xiriira owner-ka soo galay.
const getOwnerLaundry = async (userId: string) => {
  // Soo hel owner firfircoon oo ku xiran user-kan.
  const owner = await OwnerModel.findOne({ userId, status: "active" });
  // Haddii owner-ku aanu jirin, sheeg khaladka owner-ka.
  if (!owner) return { error: "owner" as const };

  // Owner-ka u raadi laundry-giisa.
  const laundry = await LaundryModel.findOne({ ownerId: owner._id });
  // Haddii laundry la waayo, sheeg khaladka laundry-ga.
  if (!laundry) return { error: "laundry" as const };

  // Soo celi laundry la helay si endpoint-yadu u adeegsadaan.
  return { laundry } as const;
};

// U dir jawaab ku habboon iyadoo ku xiran khaladka helitaanka owner/laundry.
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

// Hubi in aqoonsiga adeeggu yahay ObjectId sax ah.
const isValidServiceId = (id: unknown): id is string =>
  typeof id === "string" && mongoose.Types.ObjectId.isValid(id);

// Dadweynuhu waxay arki karaan adeegyada firfircoon ee laundries firfircoon.
export const getAllServices = async (req: Request, res: Response): Promise<void> => {
  try {
    // Haddii laundryId la soo diray, adeegyada laundry-gaas oo keliya muuji.
    const laundryId = req.query.laundryId;

    if (laundryId !== undefined) {
      // Hubi in laundryId-gu qoraal ObjectId sax ah yahay.
      if (typeof laundryId !== "string" || !mongoose.Types.ObjectId.isValid(laundryId)) {
        res.status(400).json({ message: "Invalid laundry ID" });
        return;
      }

      // Hubi in laundry-ga la codsaday firfircoon yahay.
      const laundry = await LaundryModel.exists({ _id: laundryId, status: "active" });
      if (!laundry) {
        // Laundry aan firfircoonayn wuxuu soo celiyaa liis madhan.
        res.status(200).json({ services: [] });
        return;
      }

      // Soo qaado adeegyada firfircoon oo magac ahaan u kala hormari.
      const services = await ServiceModel.find({ laundryId, status: "active" }).sort({ serviceName: 1 });
      res.status(200).json({ services });
      return;
    }

    // Soo hel aqoonsiyada laundries-ka firfircoon.
    const activeLaundryIds = await LaundryModel.distinct("_id", { status: "active" });
    // U beddel aqoonsiyada set si si fudud loo hubiyo.
    const activeLaundryIdSet = new Set(activeLaundryIds.map(String));
    // Soo qaado adeegyada firfircoon oo magac ahaan u kala hormari.
    const services = await ServiceModel.find({ status: "active" }).sort({ serviceName: 1 });
    res.status(200).json({
      // Ka reeb adeegyada ay leeyihiin laundries aan firfircoonayn.
      services: services.filter((service) => activeLaundryIdSet.has(service.laundryId.toString())),
    });
  } catch (error) {
    console.error("Failed to load services:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Dadweynuhu waxay furi karaan faahfaahinta hal adeeg oo firfircoon.
export const getServiceById = async (req: Request, res: Response): Promise<void> => {
  // Ka qaado serviceId-ga URL-ka.
  const serviceId = req.params.serviceId;
  // Diid aqoonsi adeeg oo khaldan.
  if (!isValidServiceId(serviceId)) {
    res.status(400).json({ message: "Invalid service ID" });
    return;
  }

  try {
    // Soo hel adeegga la codsaday haddii uu firfircoon yahay.
    const service = await ServiceModel.findOne({ _id: serviceId, status: "active" });
    if (!service) {
      res.status(404).json({ message: "Service not found" });
      return;
    }

    // Hubi in laundry-ga adeegga bixiya uu firfircoon yahay.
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

// Owner-ka soo galay wuxuu arki karaa adeegyada laundry-giisa, xaalad kasta ha lahaadeene.
export const getMyServices = async (req: Request, res: Response): Promise<void> => {
  const userId = req.userId;
  if (!userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  try {
    // Soo hel laundry-ga owner-ka.
    const result = await getOwnerLaundry(userId);
    if ("error" in result) {
      sendOwnerError(res, result.error);
      return;
    }

    // Soo qaado adeegyada laundry-ga, kuwa dhowaan la sameeyayna marka hore.
    const services = await ServiceModel.find({ laundryId: result.laundry._id }).sort({ createdAt: -1 });
    res.status(200).json({ services });
  } catch (error) {
    console.error("Failed to load owner's services:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Owner-ku wuxuu adeeg cusub u samayn karaa laundry-giisa.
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

    // Ka qaado xogta adeegga cusub body-ga codsiga.
    const { serviceName, description, imageUrl, price, priceType } = req.body;
    // Hubi in magaca adeegga la bixiyay.
    if (typeof serviceName !== "string" || !serviceName.trim()) {
      res.status(400).json({ message: "Service name is required" });
      return;
    }
    // Sharaxaad haddii la bixiyay waa inay qoraal noqotaa.
    if (description !== undefined && typeof description !== "string") {
      res.status(400).json({ message: "Description must be text" });
      return;
    }
    // Sawirka haddii la bixiyay waa inuu noqdaa URL HTTP ama HTTPS.
    if (imageUrl !== undefined && (typeof imageUrl !== "string" || (imageUrl && !/^https?:\/\//i.test(imageUrl)))) {
      res.status(400).json({ message: "Image URL must be a valid HTTP URL" });
      return;
    }
    // Qiimuhu waa inuu tiro sax ah noqdaa oo aanu tabanayn.
    if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
      res.status(400).json({ message: "Price must be a non-negative number" });
      return;
    }
    // Hubi in nooca qiimuhu ku jiro noocyada la oggol yahay.
    if (typeof priceType !== "string" || !priceTypes.includes(priceType as ServicePriceType)) {
      res.status(400).json({ message: "Price type must be per_item, per_kg, or fixed" });
      return;
    }

    // Samee adeegga cusub oo ku xidh laundry-ga owner-ka.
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

// Owner-ku wuxuu cusboonaysiin karaa xogta adeeg isaga u gaar ah oo keliya.
export const updateService = async (req: Request, res: Response): Promise<void> => {
  // Ka qaado userId-ga owner-ka iyo serviceId-ga URL-ka.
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

    // Akhri meelaha adeegga laga yaabo in la beddelo.
    const { serviceName, description, imageUrl, price, priceType, status } = req.body;
    // Samee shay madhan oo lagu ururinayo keliya xogta saxda ah ee la beddelayo.
    const updates: {
      serviceName?: string;
      description?: string;
      imageUrl?: string;
      price?: number;
      priceType?: ServicePriceType;
      status?: ServiceStatus;
    } = {};

    // Haddii magac cusub yimid, hubi kadibna geli xogta cusboonaysiinta.
    if (serviceName !== undefined) {
      if (typeof serviceName !== "string" || !serviceName.trim()) {
        res.status(400).json({ message: "Service name cannot be empty" });
        return;
      }
      updates.serviceName = serviceName.trim();
    }
    // Hubi sharaxaadda cusub inay qoraal tahay.
    if (description !== undefined) {
      if (typeof description !== "string") {
        res.status(400).json({ message: "Description must be text" });
        return;
      }
      updates.description = description.trim();
    }
    // Hubi in URL-ka sawirka cusub sax yahay.
    if (imageUrl !== undefined) {
      if (typeof imageUrl !== "string" || (imageUrl && !/^https?:\/\//i.test(imageUrl))) {
        res.status(400).json({ message: "Image URL must be a valid HTTP URL" });
        return;
      }
      updates.imageUrl = imageUrl.trim();
    }
    // Hubi in qiimaha cusub yahay tiro sax ah oo aan tabanayn.
    if (price !== undefined) {
      if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
        res.status(400).json({ message: "Price must be a non-negative number" });
        return;
      }
      updates.price = price;
    }
    // Hubi in nooca qiimaha cusub la oggol yahay.
    if (priceType !== undefined) {
      if (typeof priceType !== "string" || !priceTypes.includes(priceType as ServicePriceType)) {
        res.status(400).json({ message: "Price type must be per_item, per_kg, or fixed" });
        return;
      }
      updates.priceType = priceType as ServicePriceType;
    }
    // Hubi in xaaladda cusub tahay active ama inactive.
    if (status !== undefined) {
      if (typeof status !== "string" || !serviceStatuses.includes(status as ServiceStatus)) {
        res.status(400).json({ message: "Status must be active or inactive" });
        return;
      }
      updates.status = status as ServiceStatus;
    }
    // Diid codsi aan wadan meel la cusboonaysiinayo.
    if (Object.keys(updates).length === 0) {
      res.status(400).json({ message: "Provide at least one field to update" });
      return;
    }

    // Cusboonaysii adeegga keliya haddii uu leeyahay laundry-ga owner-kan.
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

// Owner-ku wuxuu tirtiri karaa adeeg isaga u gaar ah oo keliya.
export const deleteService = async (req: Request, res: Response): Promise<void> => {
  // Ka qaado aqoonsiga owner-ka iyo adeegga URL-ka.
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

    // Tirtir adeegga haddii uu ka tirsan yahay laundry-ga owner-ka.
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
