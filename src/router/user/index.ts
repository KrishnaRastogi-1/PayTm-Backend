import express from "express";
import zod from "zod";
import jwt from "jsonwebtoken";
import { Account, User } from "../../db/db.js";
import { hashPassword, verifyPassword } from "../../hashing.js";
import { JWT_SECRET } from "../../config.js";
import authMiddleware from "../../middleware.js";

const userRouter = express.Router();

const signupSchema = zod.object({
    username: zod.string().min(3),
    password: zod.string().min(4),
    firstName: zod.string(),
    lastName: zod.string()
})

userRouter.post("/signup", async (req, res) => {
    const body = req.body;

    const { success, data } = signupSchema.safeParse(body);
    if (!success) {
        return res.status(411).json({
            message: "Invalid input"
        })
    }

    const user = await User.findOne({
        username: data.username
    })

    if (user) {
        console.log("User already exist")
    }

    const hashedPassword = await hashPassword(data.password);

    const dbUser = await User.create({
        ...data,
        password: hashedPassword
    })

    await Account.create({
        userId: dbUser._id,
        balance: 1 + Math.random() * 10000
    })

    const token = jwt.sign({
        userId: dbUser._id
    }, JWT_SECRET)

    return res.status(200).json({
        message: "User created successfully",
        token: token,
    })
})

const signinSchema = zod.object({
    username: zod.string().min(3),
    password: zod.string().min(4)
})

userRouter.post("/signin", async (req, res) => {
    const body = req.body;
    const { success, data } = signinSchema.safeParse(body);

    if (!success) {
        return res.status(411).json({
            message: "Invalid input"
        })
    }

    const user = await User.findOne({
        username: data.username
    })

    if (!user) {
        return res.status(411).json({
            message: "User not found"
        })
    }

    const isPasswordValid = await verifyPassword(data.password, user.password)

    if (!isPasswordValid) {
        return res.status(411).json({
            message: "Invalid Credentials"
        })
    }

    const token = jwt.sign({
        userId: user._id
    }, JWT_SECRET)

    return res.status(200).json({
        message: "User signin successfully",
        token: token
    })
})

const updatePassSchema = zod.object({
    password: zod.string().min(4)
})

userRouter.put("/update", authMiddleware, async (req, res) => {
    const body = req.body;

    const { success, data } = updatePassSchema.safeParse(body);
    if (!success) {
        return res.status(400).json({
            message: "Error while updating information"
        })
    }
    
    const hashedPassword = await hashPassword(data.password);
    
    await User.updateOne({ _id: req.userId}, { password: hashedPassword})

    return res.status(200).json({
        message: "Password updated successfully"
    })
})

userRouter.get("/me", authMiddleware, async (req, res) => {
    if (!req.userId) {
        return res.status(401).json({ message: "Unauthorized" })
    }

    const user = await User.findById(req.userId);

    if (!user) {
        return res.status(404).json({ message: "User not found" })
    }

    return res.json({
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        _id: user._id
    })
})

userRouter.get("/bulk", async (req, res) => {
    const filter = (req.query.filter as string) || "";

    const user = await User.find({
        $or: [{
            firstName: {
                "$regex": filter
            }
        }, {
            lastName: {
                "$regex": filter
            }
        }]
    })

    return res.json({
        user: user.map(user => ({
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            _id: user._id
        }))
    })
})
          

export default userRouter;