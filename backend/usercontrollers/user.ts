
import UserModel from "../userModels/user.ts";
import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import generateToken from "../utilats/token.ts";

// Register User

export const registerUser = async (req: Request, res: Response) => {
  const { username, email, password, phone, address, gender  } = req.body;

  try {
    // Check required fields
    if (!username || !email || !password) {
      return res.status(400).json({
        message: "Please provide all required fields",
      });
    }

    // Check existing user
    const existingUser = await UserModel.findOne({
      email: email.trim().toLowerCase(),
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already exists",
      });
    }

    // Check password length
    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    if (phone !== undefined && (typeof phone !== "string" || !phone.trim())) {
      return res.status(400).json({ message: "Phone must not be empty" });
    }
    if (address !== undefined && (typeof address !== "string" || !address.trim())) {
      return res.status(400).json({ message: "Address must not be empty" });
    }
    if (gender !== undefined && gender !== "male" && gender !== "female" && gender !== "other") {
      return res.status(400).json({ message: "Gender must be male, female, or other" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await UserModel.create({
      username: username.trim(),
      email: email.trim().toLowerCase(),
      // Privileges are never accepted from public signup input.
      isAdmin: false,
      password: hashedPassword,
      ...(typeof phone === "string" ? { phone: phone.trim() } : {}),
      ...(typeof address === "string" ? { address: address.trim() } : {}),
      ...(gender !== undefined ? { gender } : {}),
    });

    return res.status(201).json({
      message: "User registered successfully",
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        address: user.address,
        gender: user.gender,
        isAdmin: user.isAdmin,
        isActive: user.isActive,
      },
    });

  } catch (error: any) {
    console.error(error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};


// Login User

export const loginUser = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({
        message: "Please provide both email and password",
      });
    }

    const user = await UserModel.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: "Account is inactive",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password || ""
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    // Generate token - unchanged
    const token = generateToken(user._id.toString(), res);

    return res.status(200).json({
      token,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        address: user.address,
        gender: user.gender,
        isAdmin: user.isAdmin,
        isActive: user.isActive,
      },
      message: "User logged in successfully",
    });

  } catch (error: any) {
    console.error(error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};


// Logout User
export const logoutUser = (req: Request, res: Response) => {
  res.clearCookie("token");

  res.status(200).json({
    message: "User logged out successfully",
  });
};

// Get All Users
export const getAllUsers = async (_req: Request, res: Response) => {
  try {
    const allUsers = await UserModel.find().select("-password");

    res.status(200).json({
      users: allUsers,
    });

  } catch (error: any) {
    console.error(error);
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Get User By ID
export const getUserById = async (req: Request, res: Response) => {
  try {
    const user = await UserModel.findById(req.params.userId).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({ user });
  } catch (error: any) {
    console.error(error);
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Delete User
export const deleteUser = async (req: Request, res: Response) => {
  const { userId } = req.params;

  try {
    const user = await UserModel.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const deletedUser = await UserModel.findByIdAndDelete(userId);

    res.status(200).json({
      message: "User deleted successfully",
      user: deletedUser,
    });

  } catch (error: any) {
    console.error(error);
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Update User
export const updateUser = async (req: Request, res: Response) => {
  const { userId } = req.params;
  const { Name, email, password, isAdmin } = req.body;

  try {
    const user = await UserModel.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const updatedUser = await UserModel.findByIdAndUpdate(
      userId,
      { Name, email, password, isAdmin },
      { new: true }
    );

    res.status(200).json({
      message: "User updated successfully",
      user: updatedUser,
    });

  } catch (error: any) {
    console.error(error);
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};
