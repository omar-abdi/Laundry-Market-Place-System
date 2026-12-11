import { Router } from "express";
import {
  getAllOwners,
  getOwnerById,
  registerOwner,
  updateOwner,
} from "../ownercontrollers/owner.ts";
import authMiddleware from "../Middleware/auth.ts";
import onlyAdmin from "../security/adminroute.ts";

const router = Router();

router.use(authMiddleware, onlyAdmin);
router.post("/register", registerOwner);
router.get("/all", getAllOwners);
router.get("/:ownerId", getOwnerById);
router.put("/:ownerId", updateOwner);

export default router;
