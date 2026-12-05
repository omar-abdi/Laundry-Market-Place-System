import { Router } from "express";

import {

  getCurrentUser,
  updateCurrentUser,
} from "../usercontrollers/auth.ts";
import authMiddleware from "../Middleware/auth.ts";


const router = Router();

router.get("/me", authMiddleware, getCurrentUser);
router.put("/me", authMiddleware, updateCurrentUser);



export default router;