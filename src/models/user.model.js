import mongoose , {Schema} from "mongoose";
import {hash, compare} from "bcryptjs"
import jwt from "jsonwebtoken";

const userSchema = new Schema({
    name: {
        type: String,
        required: true  
    },
    email: {
        type: String,   
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    role : {
        type : String,
        enum : ["Admin", "Employee" ,"HR"],
        default : "Employee"
    },
    department : {
        type : String,
        enum : ["HR", "Engineering", "Sales", "Marketing"],
        default : "Engineering"    },
    avatar : {
        type : String,
        default : "default.png"
    },
    refreshToken : {
        type : String,
        default : null
    }


},
{
    timestamps : true
})

userSchema.pre("save", async function (next) {
    if (!this.isModified("password")) return;
    this.password = await hash(this.password, 10);
});

userSchema.methods.isPasswordCorrect = async function (pass) {
    return await compare(pass, this.password)
}


userSchema.methods.generateAccessToken = function (pass) {
    return jwt.sign({ 
        id : this._id,
        email :this.email,
        name: this.name
    },
 process.env.ACCESS_TOKEN_SECRET, {expiresIn : process.env.ACCESS_TOKEN_EXPIRES_IN})
}

userSchema.methods.generateRefreshToken = function () {
    const refreshToken = jwt.sign({ id: this._id },
         process.env.REFRESH_TOKEN_SECRET, 
         { expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN })
    
    return refreshToken
}

export const User = mongoose.model("User", userSchema);