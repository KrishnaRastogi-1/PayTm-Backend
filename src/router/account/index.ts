import express from "express";
import authMiddleware from "../../middleware.js";
import { Account } from "../../db/db.js";
import mongoose from "mongoose";

const accountRouter = express.Router();

accountRouter.get("/balance", authMiddleware, async (req, res) => {
    if (!req.userId) {
        return res.status(401).json({
            message: "Unauthorized"
        })
    } 

    const account = await Account.findOne({
        userId: req.userId
    })

    if (!account) {
        return res.status(404).json({
            message: "Account not found"
        })
    }

    return res.json({
        balance: account.balance
    })
})

accountRouter.post("/transfer", authMiddleware, async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const { amount, to } = req.body;

        if (!req.userId) {
            await session.abortTransaction();
            session.endSession();
            return res.status(403).json({
                message: "Unauthorized"
            })
        }

        if (!amount || typeof amount !== "number" || amount <= 0 || !to) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({
                message: "Invalid input"
            })
        }

        const account = await Account.findOne({
            userId: req.userId
        }).session(session);

        if (!account || account.balance < amount) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({
                message: "Insufficient balance"
            })
        }

        const toAccount = await Account.findOne({
            userId: to
        }).session(session);

        if (!toAccount) {
            await session.abortTransaction();
            session.endSession();
            return res.status(404).json({
                message: "Account not found"
            })
        }

        await Account.updateOne(
            { userId: req.userId },
            { $inc: { balance: -amount }}
        ).session(session);

        await Account.updateOne(
            { userId: to },
            { $inc: { balance: amount }}
        ).session(session);

        await session.commitTransaction();
        session.endSession();

        return res.status(200).json({
            message: "Transfer successful"
        })

    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        return res.status(500).json({
            message: "Transfer failed"
        })
    }
})

export default accountRouter;