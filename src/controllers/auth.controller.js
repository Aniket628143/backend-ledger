import userModel from "../models/user.model.js";
import  jwt from "jsonwebtoken";
import config from "../config/config.js";
import emailService from "../services/email.service.js";
import tokenBlacklistModel from "../models/blacklist.model.js";

/** 
* - user registration controller
* - POST /api/auth/register
*/
async function userRegistrationController(req, res){
    const {email, name, password} = req.body    
    const isExists = await userModel.findOne({email: email})

    if (isExists) {
        return res.status(422).json({
            message: "User already exists with email",
            status: 'failed'
        })
    }

    const user = await userModel.create({email, name, password})

    const token = jwt.sign({
        id: user._id
    }, config.JWT_SECRET, {
        expiresIn: '3d'
    })

    res.cookie('token', token)

    res.status(201).json({
        message: "User registered successfully",
        user: {
            id: user._id,
            email: user.email,
            name: user.name 
        },
        token
    })

    await emailService.sendRegistrationEmail(user.email, user.name)

}

/**
 * - User Login Controller
 * - POST /api/auth/login
 */
async function userLoginController(req, res){
    const {email, password} = req.body

    const user = await userModel.findOne({email: email}).select('+password')
    if (!user) {
        return res.status(401).json({
            message: "Email or Password is Invalid"
        })
    }
    
    const isValidPassword = await  user.comparePassword(password)
    if (!isValidPassword) {
        return res.status(401).json({
            message: "Email or Password is Invalid"
        })
    }

    const token = jwt.sign({
        id: user._id
    }, config.JWT_SECRET, {
            expiresIn: '3d'

    })
    
    res.cookie('token', token)

    res.status(200).json({
        message: "User logged in successfully",
        user: {
            id: user._id,
            email: user.email,
            name: user.name 
        }
    })

}


async function userLogoutController(req, res) {
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1]

    if (!token) {
        return res.status(400).json({
            message: "Unauthorized"
        })
    }

    

    res.clearCookie('token')
    
    await tokenBlacklistModel.create({token: token})


    res.status(200).json({
        message: "User logged out successfully"
    })

}

export default {
    userRegistrationController,
    userLoginController,
    userLogoutController
}