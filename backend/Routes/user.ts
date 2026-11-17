import {Router} from "express";
import { loginUser, registerUser ,logoutUser } from "../usercontrollers/user.ts";



const router = Router();

router.post("/register", registerUser);
router.post("/login", loginUser);

router.post("/logout", logoutUser);



export default router;