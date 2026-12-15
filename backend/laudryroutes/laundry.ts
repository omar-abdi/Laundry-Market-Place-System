import { Router } from "express";
import {
  getAllLaundries,
  getLaundryById,
  registerLaundry,
  updateLaundry,
} from "../laundrycontroler/laundry.ts";
import authMiddleware from "../Middleware/auth.ts";
import onlyAdmin from "../security/adminroute.ts";
const router = Router();

router.post("/register", authMiddleware, onlyAdmin, registerLaundry);
router.get("/all", getAllLaundries);
router.get("/:laundryId", getLaundryById);
router.put("/:laundryId", authMiddleware, onlyAdmin, updateLaundry);



export default router;
