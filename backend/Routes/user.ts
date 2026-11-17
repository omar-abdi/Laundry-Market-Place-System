import {Router} from "express";
import { registerUser } from "../usercontrollers/user.ts";

const router = Router();

router.post("/register", registerUser);



export default router;