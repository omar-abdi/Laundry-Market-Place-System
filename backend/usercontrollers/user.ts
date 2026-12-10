
import UserModel from "../userModels/user.ts";
import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import generateToken from "../utilats/token.ts";

// Register User
export const registerUser = async (req: Request, res: Response) => {
  const submittedName = req.body.Name ?? req.body.name;
  const email = req.body.email;
  const password = req.body.password;
  const Name = typeof submittedName === "string" ? submittedName.trim() : "";
  const normalizedEmail =
    typeof email === "string" ? email.trim().toLowerCase() : "";

  try {
    if (!Name || !normalizedEmail || typeof password !== "string" || !password) {
      return res.status(400).json({
        message: "Please provide all required fields",
      });
    }

    const existingUser = await UserModel.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long",
      });
    }

    if (!/^[A-Z]/.test(Name)) {
      return res.status(400).json({
        message: "Name must start with a capital letter",
      });
    }

    if (normalizedEmail.indexOf("@") === -1 || normalizedEmail.indexOf(".") === -1) {
      return res.status(400).json({
        message: "Invalid email format",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await UserModel.create({
      Name,
      email: normalizedEmail,
      password: hashedPassword,
    });

    res.status(201).json({
      user: {
        Name: user.Name,
        email: user.email,
        isAdmin: user.isAdmin,
      },
      message: "User registered successfully",
    });

  } catch (error: any) {
    console.error(error);
    res.status(500).json({
      message: "Server error",
      error: error.message,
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

      const user = await UserModel.findOne({ email: email})
      if (!user) {
        return res.status(401).json({
          message: "user not found",
        });
      }

        const isPasswordValid = await bcrypt.compare(password, user.password || "");
        if (!isPasswordValid) {
          return res.status(401).json({
            message: "Invalid credentials",
          });
        }

       const token = generateToken(user._id.toString(), res);

res.json({
  token,
  user: {
    Name: user.Name,
    email: user.email,
    isAdmin: user.isAdmin,
  },
  message: "User logged in successfully",
});    

}catch (error: any) { 
    res.status(500).json({
        message: "Server error",
        error: error.message,
      });     

}

}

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
