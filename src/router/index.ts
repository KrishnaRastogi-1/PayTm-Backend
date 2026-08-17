import express from "express";
import userRouter from "./user/index.js";
import accountRouter from "./account/index.js";

const mainRouter = express.Router();

mainRouter.use("/user", userRouter);
mainRouter.use("/account", accountRouter);

export default mainRouter;