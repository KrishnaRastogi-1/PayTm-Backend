import mongoose, { Schema } from "mongoose";
import dotenv from "dotenv";
dotenv.config();

const mongooseUrl = process.env.MONGOOSE_URL;

if (!mongooseUrl) {
    console.log("Database url is not present");
    process.exit(1)
}

async function connection() {
    try {
        await mongoose.connect(mongooseUrl!)
        console.log("database is connected successfully")
    } catch (err) {
        console.log(err)
    }
}
connection();

interface IUser {
    username: string,
    password: string,
    firstName: string,
    lastName: string
}

interface IAccount {
    balance: number,
    userId: mongoose.Types.ObjectId
}

const userSchema = new Schema<IUser>({
    username: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    firstName: { type: String},
    lastName: { type: String }
})

const accountSchema = new Schema<IAccount>({
    userId: { 
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true 
    },
    balance: {
        type: Number,
        required: true
    }
})

export const User = mongoose.model<IUser>("User", userSchema);
export const Account = mongoose.model<IAccount>("Account", accountSchema);