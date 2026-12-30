import { Router } from "express";
import authMiddleware from "../Middleware/auth.ts";
import { createReview, getLaundryReviews, getMyReviews } from "../ReviewController/review.ts";

const router = Router();

router.get("/my", authMiddleware, getMyReviews);
router.get("/laundry/:laundryId", getLaundryReviews);
router.post("/", authMiddleware, createReview);

export default router;
