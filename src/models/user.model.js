import mongoose from "mongoose";
import bcrypt from "bcryptjs"

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, "email is required for user creation"],
        unique: [true, "email must be unique"],
        trim: true,
        lowercase: true,
        match: [
          /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, 'Please enter a valid email address'
        ]
    },
    name: {
        type: String,
        required: [true, "name is required for user creation"],
    },
    password: {
        type: String,
        required: [true, "password is required for user creation"],
        minlength: [8, "password must be at least 8 characters long"],
        select: false
    },
    systemUser: {
        type: Boolean,
        default: false,
        immutable: true,
        select: false
    }
},{
    timestamps: true
})

userSchema.pre('save', async function(){
    if(!this.isModified("password")){
        return 
    }  
    const hash = await bcrypt.hash(this.password, 10)
    this.password = hash    
    return 
})

userSchema.methods.comparePassword = async function(password){
    return await bcrypt.compare(password, this.password)
}

const userModel = mongoose.model("User", userSchema)

export default userModel
