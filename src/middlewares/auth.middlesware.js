import userModel from "../models/user.model.js";
import jwt from "jsonwebtoken";
import config from "../config/config.js";
import tokenBlacklistModel from "../models/blacklist.model.js";

async function authMiddleware(req, res, next) {
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1]

    if (!token) {
        return res.status(401).json({
            message: "Unauthorized"
        })
    }

    const isBlacklisted = await tokenBlacklistModel.findOne({token: token})
    if (isBlacklisted) {
        return res.status(401).json({
            message: "Unauthorized access, token is blacklisted"
        })
    }

    try {
        const decoded = jwt.verify(token, config.JWT_SECRET)
        const user = await userModel.findById(decoded.id)
        req.user = user
        return next()

    } catch (error) {
        return res.status(401).json({
            message: "Token is invalid"
        })
    }
}


async function authSystemUserMiddleware(req, res, next) {
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1]

    if(!token){
        return res.status(401).json({
            message: "Unauthorized access, token is missing"
        })
    }

    const isBlacklisted = await tokenBlacklistModel.findOne({token: token})
    if(isBlacklisted){
        return res.status(401).json({
            message: "Unauthorized access, token is blacklisted"
        })
    }

    try {
        const decoded =  jwt.verify(token, config.JWT_SECRET)
        const user = await userModel.findById(decoded.id).select('+systemUser')

        if(!user.systemUser){
            return res.status(403).json({
                message: "Forbidden Access, Not a system user"
            })
        }
         req.user = user
         return next()      
    } catch (error) {
        return res.status(401).json({
            message: "Token is invalid"
        })  

    }
}


export default {
    authMiddleware,
    authSystemUserMiddleware
}