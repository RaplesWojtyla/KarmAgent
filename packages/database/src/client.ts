import { PrismaClient } from "../generated/prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import dotenv from "dotenv"
import path from "path"

dotenv.config({
    path: path.resolve(import.meta.dirname, "../../../.env")
})

const dbUrl = process.env.DATABASE_URL

if (!dbUrl) {
    throw new Error("DATABASE_URL is not set")
}

function createClient() {
    const adapter = new PrismaPg({
        connectionString: dbUrl
    })

    return new PrismaClient({ adapter })
}

const globalForPrisma = globalThis as unknown as {
    db: PrismaClient | undefined
}

export const db = globalForPrisma.db ?? createClient()

if (process.env.NODE_ENV === "development") globalForPrisma.db = db
