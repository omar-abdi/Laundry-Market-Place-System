import  {Router} from "express";

import { getCurrentUser } from "../usercontrollers/auth.ts";
import authMiddleware from "../Middleware/auth.ts";


const router = Router();

router.get("/me", authMiddleware, getCurrentUser);


export default router;