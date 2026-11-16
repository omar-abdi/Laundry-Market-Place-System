import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_RUL as string);     

    console.log(`MongoDB connected sucessfully `);
    } catch (err :any) {   
    console.error(`Error: ${(err as Error).message}`);
    }

}

export default connectDB;