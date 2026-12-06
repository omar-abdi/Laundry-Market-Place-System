import {Router} from "express";

import { registerLaundryWithOwner } from "../laundrycontroler/laundry.ts";
import authMiddleware from "../Middleware/auth.ts";
import onlyAdmin from "../security/adminroute.ts";

const router = Router();

router.post("/register", authMiddleware , onlyAdmin, registerLaundryWithOwner); 
   

export default router;