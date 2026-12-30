import express from "express"
import dotenv from "dotenv"
import cors from "cors"
import dbConnect from "./config/connection.ts"
import userRoutes from "./Routes/user.ts"
import authRoutes from "./Routes/auth.ts"
import cookieParser from "cookie-parser";
import laundryRoutes from "./laudryroutes/laundry.ts"
import ownerRoutes from "./ownerRoutes/ownerroute.ts"
import ownerDashboardRoutes from "./ownerRoutes/ownwer.dashbroad.ts"
import EmployeeRoutes from "./empRoutes/employeeRoutes.ts"
import serviceRoutes from "./ServiceRoutes/service.ts"
import orderRoutes from "./OrderRoutes/order.ts"
import reviewRoutes from "./ReviewRoutes/review.ts"
import { sendContactEmail } from "./contact.ts"
dotenv.config()
const app = express()
app.use(cors({
  origin: (origin, callback) => {
    const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:3000")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error("Origin is not allowed by CORS"));
  },
  credentials: true,
}));
app.use(express.json({ limit: "100kb" }))
app.use(cookieParser())
app.use("/api/users", userRoutes)
app.use("/api/auth", authRoutes)
app.use("/api/laundries", laundryRoutes)
app.use("/api/owners", ownerRoutes)
app.use("/api/owner-dashboard", ownerDashboardRoutes)
app.use("/api/employees", EmployeeRoutes)
app.use("/api/services", serviceRoutes)
app.use("/api/orders", orderRoutes)
app.use("/api/reviews", reviewRoutes)
// Contact form-ka frontend-ka ayaa endpoint-kan u dira email taageero.
app.post("/api/contact", sendContactEmail)

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" })
})

const PORT = process.env.PORT || 8000

const startServer = async () => {
  await dbConnect()

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
  })
}

startServer().catch((error) => {
  console.error("Failed to start server:", error)
  process.exit(1)
})
