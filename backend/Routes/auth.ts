import { Router } from "express";

import {
  getCurrentUser,
  requestPasswordReset,
  resetPassword,
  updateCurrentUser,
} from "../usercontrollers/auth.ts";
import authMiddleware from "../Middleware/auth.ts";


const router = Router();

router.post("/forgot-password", requestPasswordReset);
router.post("/reset-password", resetPassword);
router.get("/me", authMiddleware, getCurrentUser);
router.put("/me", authMiddleware, updateCurrentUser);



export default router;