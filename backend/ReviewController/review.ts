import type { Request, Response } from "express";
import mongoose from "mongoose";
import OrderModel from "../OrderModel/order.ts";
import ReviewModel from "../ReviewModel/review.ts";

export const createReview = async (req: Request, res: Response): Promise<void> => {
  if (!req.userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }
  const { orderId, rating, comment } = req.body ?? {};
  if (typeof orderId !== "string" || !mongoose.isValidObjectId(orderId)) {
    res.status(400).json({ message: "Valid order ID is required" });
    return;
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    res.status(400).json({ message: "Rating must be a whole number from 1 to 5" });
    return;
  }
  if (comment !== undefined && (typeof comment !== "string" || comment.length > 1000)) {
    res.status(400).json({ message: "Review must be text up to 1000 characters" });
    return;
  }

  try {
    const order = await OrderModel.findOne({
      _id: orderId,
      customerId: req.userId,
      status: "completed",
    }).select("customerId laundryId");
    if (!order) {
      res.status(404).json({ message: "Completed order not found" });
      return;
    }

    const review = await ReviewModel.create({
      orderId: order._id,
      customerId: order.customerId,
      laundryId: order.laundryId,
      rating,
      comment: typeof comment === "string" ? comment.trim() : "",
    });
    res.status(201).json({ message: "Review submitted", review });
  } catch (error) {
    if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
      res.status(409).json({ message: "You have already reviewed this order" });
      return;
    }
    console.error("Failed to create review:", error);
    res.status(500).json({ message: "Could not submit review" });
  }
};

export const getLaundryReviews = async (req: Request, res: Response): Promise<void> => {
  const { laundryId } = req.params;
  if (!mongoose.isValidObjectId(laundryId)) {
    res.status(400).json({ message: "Invalid laundry ID" });
    return;
  }

  try {
    const [reviews, summary] = await Promise.all([
      ReviewModel.find({ laundryId })
        .populate("customerId", "username")
        .sort({ createdAt: -1 })
        .limit(50),
      ReviewModel.aggregate([
        { $match: { laundryId: new mongoose.Types.ObjectId(laundryId) } },
        { $group: { _id: null, count: { $sum: 1 }, averageRating: { $avg: "$rating" } } },
      ]),
    ]);
    res.status(200).json({
      reviews,
      summary: {
        count: summary[0]?.count ?? 0,
        averageRating: summary[0]?.averageRating ?? 0,
      },
    });
  } catch (error) {
    console.error("Failed to load laundry reviews:", error);
    res.status(500).json({ message: "Could not load reviews" });
  }
};

export const getMyReviews = async (req: Request, res: Response): Promise<void> => {
  if (!req.userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }
  try {
    const reviews = await ReviewModel.find({ customerId: req.userId }).select("orderId");
    res.status(200).json({ reviews });
  } catch (error) {
    console.error("Failed to load customer reviews:", error);
    res.status(500).json({ message: "Could not load reviews" });
  }
};
