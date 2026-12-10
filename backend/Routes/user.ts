import {Router} from "express";
import {
  getAllUsers,
  getUserById,
  loginUser,
  logoutUser,
  registerUser,
} from "../usercontrollers/user.ts";
import authMiddleware from "../Middleware/auth.ts";
import onlyAdmin from "../security/adminroute.ts";


const router = Router();

router.post("/register", registerUser);
router.post("/login", loginUser);

router.post("/logout", logoutUser);


router.get("/all", authMiddleware  ,onlyAdmin  ,getAllUsers);
router.get("/:userId", authMiddleware, onlyAdmin, getUserById);



export default router;