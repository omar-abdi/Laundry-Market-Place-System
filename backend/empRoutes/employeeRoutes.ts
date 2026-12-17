import { Router, type NextFunction, type Request, type Response } from "express";
import authMiddleware from "../Middleware/auth.ts";
import ownerModel from "../ownerModal/owner.ts";
import {
  deleteEmployee,
  getEmployeeById,
  getMyEmployees,
  registerEmployee,
  updateEmployee,
} from "../empcontrollers/employees.ts";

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
    const owner = await ownerModel.exists({ userId: req.userId, status: "active" });
    if (!owner) {
      res.status(403).json({ message: "Active owner access required" });
      return;
    }
    next();
  } catch (error) {
    console.error("Employee route authorization failed:", error);
    res.status(500).json({ message: "Server error" });
  }
};

router.use(authMiddleware, requireActiveOwner);
router.get("/", getMyEmployees);
router.get("/:id", getEmployeeById);
router.post("/", registerEmployee);
router.put("/:id", updateEmployee);
router.delete("/:id", deleteEmployee);

export default router;
