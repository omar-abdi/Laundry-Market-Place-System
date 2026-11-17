import  {Router} from "express";

import { getCurrentUser } from "../usercontrollers/auth.ts";
import authMiddleware from "../Middleware/auth.ts";
import { getAllUsers } from "../usercontrollers/user.ts";

const router = Router();

router.get("/me", authMiddleware, getCurrentUser);
router.get("/all", authMiddleware, getAllUsers);


export default router;