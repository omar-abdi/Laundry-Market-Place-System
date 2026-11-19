import {Router} from "express";
import { registerLaundry, getAllLaundries, getLaundryById } from "../laundrycontroler/laundry.ts";
import authMiddleware from "../Middleware/auth.ts";
import onlyAdmin from "../security/adminroute.ts";  


const router = Router();

router.post("/register", authMiddleware, onlyAdmin, registerLaundry);
router.get("/all", authMiddleware, onlyAdmin, getAllLaundries);
router.get("/:id", authMiddleware, getLaundryById);  


export default router;