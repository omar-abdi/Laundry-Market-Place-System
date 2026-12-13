import {Router} from "express";
import { getMyOwnerProfile, getMyLaundry  ,getOwnerDashboardSummary} from "../ownercontrollers/ownerDashboardController.ts";
import authMiddleware from "../Middleware/auth.ts";

const router = Router();

router.use(authMiddleware);
router.get("/profile", getMyOwnerProfile);
router.get("/laundry", getMyLaundry);
router.get("/dashboard-summary", getOwnerDashboardSummary);

export default router;
