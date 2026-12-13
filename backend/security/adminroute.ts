
import type { Request, Response, NextFunction } from "express";
import UserModel from "../userModels/user.ts";

const onlyAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!req.userId) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const user = await UserModel.findById(req.userId).select(
      "isAdmin role accountStatus isActive",
    );
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    if (user.isActive === false || user.accountStatus === "pending_invitation") {
      return res.status(403).json({ message: "Account is inactive" });
    }

    if (!user.isAdmin && user.role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admin only." });
    }

    return next();
  } catch (error) {
    console.error("Admin authorization failed:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export default onlyAdmin;
