import {Router} from "express";
import { loginUser, registerUser ,logoutUser } from "../usercontrollers/user.ts";
import authMiddleware from "../Middleware/auth.ts";
import { getAllUsers } from "../usercontrollers/user.ts";
import onlyAdmin from "../security/adminroute.ts";


const router = Router();

router.post("/register", registerUser);
router.post("/login", loginUser);

router.post("/logout", logoutUser);


router.get("/all", authMiddleware  ,onlyAdmin  ,getAllUsers);



export default router;