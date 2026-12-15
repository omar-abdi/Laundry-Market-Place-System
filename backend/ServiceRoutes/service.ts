import { Router } from "express";
import authMiddleware from "../Middleware/auth.ts";
import {
  createService,
  deleteService,
  getAllServices,
  getMyServices,
  getServiceById,
  updateService,
} from "../ServiceController/service.ts";

const router = Router();

router.get("/", getAllServices);
router.get("/my", authMiddleware, getMyServices);
router.get("/:serviceId", getServiceById);
router.post("/", authMiddleware, createService);
router.put("/:serviceId", authMiddleware, updateService);
router.delete("/:serviceId", authMiddleware, deleteService);

export default router;
