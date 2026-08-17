import bcrypt from "bcrypt"

const SALT_ROUND = 10;

export async function hashPassword(password: string): Promise<string> {
    const hash = await bcrypt.hash(password, SALT_ROUND)
    return hash;
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
    const isValid = await bcrypt.compare(password, hash);
    return isValid;
}