import mongoose from "mongoose";

type Review = {
  orderId: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  laundryId: mongoose.Types.ObjectId;
  rating: number;
  comment: string;
};

const reviewSchema = new mongoose.Schema<Review>(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      unique: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    laundryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Laundry",
      required: true,
      index: true,
    },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, trim: true, maxlength: 1000, default: "" },
  },
  { timestamps: true }
);

reviewSchema.index({ laundryId: 1, createdAt: -1 });

const ReviewModel = mongoose.model<Review>("Review", reviewSchema);

export default ReviewModel;
