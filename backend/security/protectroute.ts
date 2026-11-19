
// import type { Request, Response, NextFunction } from "express";
// import jwt from "jsonwebtoken";

// // JWT token verification middleware
// const protectRoute = (
//   req: Request,
//   res: Response,
//   next: NextFunction
// ) => {
//   try {
//     // Ka soo qaad token-ka Cookie ama Authorization Header
//     const token =
//       req.cookies?.token ||
//       req.header("Authorization")?.replace("Bearer ", "");

//     // Hubi in token-ku jiro
//     if (!token) {
//       return res.status(401).json({
//         message: "Authentication token required",
//       });
//     }

//     // Hubi JWT_SECRET
//     const secret = process.env.JWT_SECRET;

//     if (!secret) {
//       throw new Error("JWT_SECRET is not configured");
//     }

//     // Xaqiiji token-ka
//     const decoded = jwt.verify(token, secret);

//     // Hubi in token-ku leeyahay userId sax ah
//     if (
//       typeof decoded === "string" ||
//       typeof decoded.userId !== "string"
//     ) {
//       return res.status(401).json({
//         message: "Invalid authentication token",
//       });
//     }

//     // Ku kaydi userId-ga request-ka
//     req.userId = decoded.userId;

//     // U gudbi request-ka middleware/controller-ka xiga
//     next();

//   } catch (error) {
//     // Maamul token khaldan ama dhacay
//     if (error instanceof jwt.JsonWebTokenError) {
//       return res.status(401).json({
//         message: "Invalid or expired token",
//       });
//     }

//     // Maamul khaladaadka kale
//     return res.status(500).json({
//       message: "Internal server error",
//     });
//   }
// };

// export default protectRoute;
