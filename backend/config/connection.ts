import mongoose from "mongoose";

const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGODB_RUL;

  if (!mongoUri) {
    throw new Error("MONGODB_URI or MONGODB_RUL is not configured");
  }

  await mongoose.connect(mongoUri);
  console.log("MongoDB connected successfully");
}

export default connectDB;