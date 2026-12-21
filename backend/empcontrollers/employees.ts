import type { Request, Response } from "express";
import mongoose from "mongoose";
import EmployeeModel from "../empolyee.modal/emp.modal.ts";
import ownerModel from "../ownerModal/owner.ts";

export const getMyEmployees = async (req: Request, res: Response) => {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const owner = await ownerModel.findOne({ userId, status: "active" });
    if (!owner) {
      return res.status(403).json({ message: "Active owner access required" });
    }

    const employees = await EmployeeModel.find({ ownerId: owner._id }).sort({ createdAt: -1 });
    return res.status(200).json({ employees });
  } catch (error) {
    console.error("Failed to load employees:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getEmployeeById = async (req: Request, res: Response) => {
  const userId = req.userId;
  const employeeId = req.params.id;
  if (!userId) {
    return res.status(401).json({ message: "Authentication required" });
  }
  if (typeof employeeId !== "string" || !mongoose.Types.ObjectId.isValid(employeeId)) {
    return res.status(400).json({ message: "Invalid employee ID" });
  }

  try {
    const owner = await ownerModel.findOne({ userId, status: "active" });
    if (!owner) {
      return res.status(403).json({ message: "Active owner access required" });
    }

    const employee = await EmployeeModel.findOne({ _id: employeeId, ownerId: owner._id });
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    return res.status(200).json({ employee });
  } catch (error) {
    console.error("Failed to load employee:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const registerEmployee = async (req: Request, res: Response) => {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const owner = await ownerModel.findOne({ userId, status: "active" });
    if (!owner) {
      return res.status(403).json({ message: "Active owner access required" });
    }

    const { fullName, phone, email, position, salary } = req.body;
    if (
      typeof fullName !== "string" || !fullName.trim() ||
      typeof phone !== "string" || !phone.trim() ||
      typeof position !== "string" || !position.trim() ||
      typeof salary !== "number" || !Number.isFinite(salary) || salary < 0
    ) {
      return res.status(400).json({ message: "Name, phone, position, and a valid monthly salary are required" });
    }

    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    if (normalizedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ message: "Enter a valid email address" });
    }

    const employeeData = {
      ownerId: owner._id,
      fullName: fullName.trim(),
      phone: phone.trim(),
      position: position.trim(),
      salary,
      ...(normalizedEmail ? { email: normalizedEmail } : {}),
    };
    const employee = await EmployeeModel.create(employeeData);

    return res.status(201).json({ message: "Employee registered successfully", employee });
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({ message: "Please check the employee information" });
    }
    console.error("Failed to register employee:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// Owner can update only employees that belong to their own laundry account.
export const updateEmployee = async (req: Request, res: Response) => {
  const userId = req.userId;
  const employeeId = req.params.id;
  if (!userId) {
    return res.status(401).json({ message: "Authentication required" });
  }
  if (typeof employeeId !== "string" || !mongoose.Types.ObjectId.isValid(employeeId)) {
    return res.status(400).json({ message: "Invalid employee ID" });
  }

  try {
    const owner = await ownerModel.findOne({ userId, status: "active" });
    if (!owner) {
      return res.status(403).json({ message: "Active owner access required" });
    }

    const { fullName, phone, email, position, salary, status } = req.body;
    if (
      typeof fullName !== "string" || !fullName.trim() ||
      typeof phone !== "string" || !phone.trim() ||
      typeof position !== "string" || !position.trim() ||
      typeof salary !== "number" || !Number.isFinite(salary) || salary < 0 ||
      (status !== "active" && status !== "inactive")
    ) {
      return res.status(400).json({ message: "Enter a valid name, phone, position, salary, and status" });
    }

    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    if (normalizedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ message: "Enter a valid email address" });
    }

    const employee = await EmployeeModel.findOneAndUpdate(
      { _id: employeeId, ownerId: owner._id },
      {
        $set: {
          fullName: fullName.trim(),
          phone: phone.trim(),
          position: position.trim(),
          salary,
          status,
          ...(normalizedEmail ? { email: normalizedEmail } : {}),
        },
        ...(!normalizedEmail ? { $unset: { email: 1 } } : {}),
      },
      { returnDocument: "after", runValidators: true }
    );
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }
    return res.status(200).json({ message: "Employee updated successfully", employee });
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({ message: "Please check the employee information" });
    }
    console.error("Failed to update employee:", error);
    return res.status(500).json({ message: "Server error" });
  }
};




// delete employee
export const deleteEmployee = async (req: Request, res: Response) => {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const owner = await ownerModel.findOne({ userId, status: "active" });
    if (!owner) {
      return res.status(403).json({ message: "Active owner access required" });
    }

    const employeeId = req.params.id;
    if (typeof employeeId !== "string" || !mongoose.Types.ObjectId.isValid(employeeId)) {
      return res.status(400).json({ message: "Invalid employee ID" });
    }

    const deletedEmployee = await EmployeeModel.findOneAndDelete({
      _id: employeeId,
      ownerId: owner._id,
    });

    if (!deletedEmployee) {
      return res.status(404).json({ message: "Employee not found or not authorized to delete" });
    }

    return res.status(200).json({ message: "Employee deleted successfully" });
  } catch (error) {
    console.error("Failed to delete employee:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
