import mongoose from "mongoose";

export type Employee = {
  ownerId: mongoose.Types.ObjectId;
  fullName: string;
  phone: string;
  email?: string;
  position: string;
  salary: number;
  status: "active" | "inactive";
};

const employeeSchema = new mongoose.Schema<Employee>(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Owner",
      required: true,
      immutable: true,
      index: true,
    },
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    email: { type: String, trim: true, lowercase: true, maxlength: 254 },
    position: { type: String, required: true, trim: true, maxlength: 80 },
    salary: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
  },
  { timestamps: true }
);

const EmployeeModel = mongoose.model<Employee>("Employee", employeeSchema);

export default EmployeeModel;
