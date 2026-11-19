import UserModel from "../userModels/user.ts";
import bcrypt from "bcryptjs";  
import type { Request, Response } from "express";
import generateToken from "../utilats/token.ts";



  export const registerUser = async (req: Request, res: Response) => {
    const { Name, email, password } = req.body;
    try{
         if (!Name || !email || !password) { 

         res.status(400).json({ message: "Please provide all required fields" });
         } 
        const existingUser = await UserModel.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }
        if(password.length < 6){
            return res.status(400).json({ message: "Password must be at least 6 characters long" });
        }  
        if(!/^[A-Z]/.test(Name)){
            return res.status(400).json({ message: "Name must start with a capital letter" });
        }  
        if(email.indexOf('@') === -1 || email.indexOf('.') === -1){
            return res.status(400).json({ message: "Invalid email format" });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await UserModel.create({
            Name,
            email,
            password: hashedPassword,
        });

        res.status(201).json({
            
            user:{
             
                Name: user.Name,
                email: user.email,
                isAdmin: user.isAdmin,  
            },
            message: "User registered successfully" });  

}catch (error :any) {
        console.error(error );
        res.status(500).json({ message: "Server error" , error: error.message});
    }

}


export const loginUser = async (req: Request, res: Response) => {
    const { email, password } = req.body;   
    try {
        if (!email || !password) {
            return res.status(400).json({ message: "Please provide all required fields" });
        }
    const user = await UserModel.findOne({ email });
    if(!user) {
        return res.status(400).json({ message: "Invalid email or password" });
    }

    if(!await bcrypt.compare(password, user.password)) {
        return res.status(400).json({ message: "Invalid email or password" });
    }

    res.status(200).json({
        token:generateToken(user._id.toString() , res),
        user: {
            Name: user.Name,    
            email: user.email,
            isAdmin: user.isAdmin,
        },
        message: "User logged in successfully"
    });

}catch (error :any) {
        console.error(error);
        res.status(500).json({ message: "Server error", error: error.message });
    }

}



export const logoutUser = (req: Request, res: Response) => {
    res.clearCookie("token");
    res.status(200).json({ message: "User logged out successfully" });
}   


export const getAllUsers = async (req: Request, res: Response) => {     

const allUsers = await UserModel.find().select("-password");
res.status(200).json({ users: allUsers });
}



export const deleteUser = async (req: Request, res: Response) => {
    const { userId } = req.params;  

    try {
        const user = await UserModel.findById(userId);  

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }   
      const deletedUser = await UserModel.findByIdAndDelete(userId);
        res.status(200).json({ message: "User deleted successfully", user: deletedUser });
    } catch (error :any) {
        console.error(error);
        res.status(500).json({ message: "Server error", error: error.message });
    }   
}




export const updateUser = async (req: Request, res: Response) => {
    const { userId } = req.params;
    const { Name, email, password  , isAdmin} = req.body; 

    try {
        const user = await UserModel.findById(userId); 
       

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

       const updateUser = await UserModel.findByIdAndUpdate(
            userId,
            { Name, email, password, isAdmin },
            { new: true }
        );  
     res.status(200).json({ message: "User updated successfully", user: updateUser });
    }   catch (error :any) {
        console.error(error);
        res.status(500).json({ message: "Server error", error: error.message });
    }   
}






