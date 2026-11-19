import mongoose from "mongoose";

type laundry ={
     laundryName: string;
  phone: string;
  email: string;
  address: string;
  description?: string;
  avatar?: string;
  status: "active" | "inactive";
}

const laundrySchema = new mongoose.Schema<laundry>({
  laundryName: {
    type: String,
    required: true, 
    },

    phone: {
        type : String,
        required: true,
    },

    email: {
        type: String,
        required: true,
    }, 
    
    address: {
        type: String,
        required: true,
    }, 



    description: { 
        type : String,
        required: false,
    },

    avatar: {
        type: String,
        required: false,
    },      
  status:{
    type : String,
    enum: ["active", "inactive"],
    default: "active",
  }








}, { timestamps: true });

const LaundryModel = mongoose.model<laundry>("Laundry", laundrySchema);
 


export default LaundryModel;
    











