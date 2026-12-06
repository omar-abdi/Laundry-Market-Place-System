import {Router} from "express";
import {getAllLaundries, getLaundryById, updateLaundry } from "../laundrycontroler/laundry.ts";
import authMiddleware from "../Middleware/auth.ts";
import onlyAdmin from "../security/adminroute.ts";
const router = Router();


router.get("/all", authMiddleware , getAllLaundries);
router.get("/:laundryId", authMiddleware, getLaundryById);
router.put("/:laundryId", authMiddleware, onlyAdmin, updateLaundry);



export default router;