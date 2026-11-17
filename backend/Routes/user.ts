import {Router} from "express";
import { loginUser, registerUser } from "../usercontrollers/user.ts";
import { getCurrentUser } from "../usercontrollers/auth.ts";
import authMiddleware from "../Middleware/auth.ts";

const router = Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", authMiddleware, getCurrentUser);



export default router;