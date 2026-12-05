import mongoose from "mongoose";


type User = {
    Name: string;
    email: string;
    password?: string;
    isAdmin: boolean;
    role: "customer" | "owner" | "admin";
    accountStatus: "active" | "pending_invitation";
    invitationTokenHash?: string;
    invitationExpiresAt?: Date;
    invitationAcceptedAt?: Date;
}


const userSchema = new mongoose.Schema<User>({
    Name: {
        type: String,    
        required: true,
        trim: true,
    },
    email: {    
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        index: true,
    },
    password: {
        type: String,
        required: function (this: User) {
            return this.accountStatus !== "pending_invitation";
        },
    },
    isAdmin: {
        type: Boolean,
      
        default: false, 
    },
   
}, {
    timestamps: true,
});     




const UserModel = mongoose.model<User>("User", userSchema);

export default UserModel;
