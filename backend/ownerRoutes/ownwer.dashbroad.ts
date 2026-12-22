import { Router, type NextFunction, type Request, type Response } from "express";
import { getMyOwnerProfile, getMyLaundry, getOwnerDashboardSummary, updateMyLaundry } from "../empcontrollers/ownerDashboardController.ts";
import authMiddleware from "../Middleware/auth.ts";
import ownerModel from "../ownerModal/owner.ts";
import {
  getOwnerNotifications,
  markOwnerNotificationRead,
} from "../NotificationController/ownerNotifications.ts";

const router = Router();

const requireActiveOwner = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  if (!req.userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  try {
    const owner = await ownerModel.exists({
      userId: req.userId,
      status: "active",
    });

    if (!owner) {
      res.status(403).json({ message: "Active owner access required" });
      return;
    }

    next();
  } catch (error) {
    console.error("Owner dashboard authorization failed:", error);
    res.status(500).json({ message: "Server error" });
  }
};

router.use(authMiddleware, requireActiveOwner);
router.get("/profile", getMyOwnerProfile);
router.get("/laundry", getMyLaundry);
router.patch("/laundry", updateMyLaundry);
router.get("/dashboard-summary", getOwnerDashboardSummary);
router.get("/notifications", getOwnerNotifications);
router.patch("/notifications/:notificationId/read", markOwnerNotificationRead);
export default router;
