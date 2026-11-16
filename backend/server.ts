import express from "express"
import dotenv from "dotenv"
import dbConnect from "./config/connection.ts"
dotenv.config()
const app = express()


const PORT = process.env.PORT || 8000


app.listen(PORT, () => {
    dbConnect()
    console.log(`Server is running on port ${PORT}`)
})