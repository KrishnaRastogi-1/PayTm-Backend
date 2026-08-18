import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import mainRouter from "./router/index.js";

dotenv.config()
const app = express();
const PORT = process.env.PORT;
app.use(cors({ origin: "https://pay-tm-frontend-omega.vercel.app" }));
app.use(express.json());

app.use("/api/v1", mainRouter);

app.listen(PORT, () => {
    console.log(`Server is running on port: ${PORT}`);
})