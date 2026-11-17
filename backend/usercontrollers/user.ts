import UserModel from "../userModels/user.ts";
import bcrypt from "bcryptjs";  
import type { Request, Response } from "express";


  export const registerUser = async (req: Request, res: Response) => {
    const { Name, email, password ,isAdmin } = req.body;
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
            isAdmin: isAdmin || false,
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