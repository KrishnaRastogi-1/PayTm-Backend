import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "./config.js";

export default async function authMiddleware(req: Request, res: Response, next: NextFunction) {
    const authHeadr = req.headers.authorization;

    if (!authHeadr || !authHeadr.startsWith("Bearer ")) {
        return res.status(411).json({
            message: "User not found"
        })
    }

    const token = authHeadr.split(" ")[1];

    if (!token) {
        return res.status(411).json({
            message: "User not found"
        })
    }

    try {
        const decode = jwt.verify(token, JWT_SECRET) as ({ userId: string })
        if (decode.userId) {
            req.userId = decode.userId
            next();
        } else {
            return res.json({})
        }
    } catch (err) {
        return res.status(401).json({ message: "Invalid or expired token" })
    }
}