import {Router} from "express";
import {
  getAllUsers,
  getUserById,
  loginUser,
  logoutUser,
  registerUser,
  updateUser,
  deleteUser,
  getAdminDashboardSummary,
} from "../usercontrollers/user.ts";
import authMiddleware from "../Middleware/auth.ts";
import onlyAdmin from "../security/adminroute.ts";


const router = Router();

router.post("/register", registerUser);
router.post("/login", loginUser);

router.post("/logout", logoutUser);


router.get("/all", authMiddleware  ,onlyAdmin  ,getAllUsers);
router.get("/admin/dashboard", authMiddleware, onlyAdmin, getAdminDashboardSummary);
router.get("/:userId", authMiddleware, onlyAdmin, getUserById);
router.put("/:userId", authMiddleware, onlyAdmin, updateUser);
router.delete("/:userId", authMiddleware, onlyAdmin, deleteUser);



export default router;
