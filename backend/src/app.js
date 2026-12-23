import express from "express";
import { userRoutes } from "./routes/userRoutes.js";
import cookieParser from "cookie-parser";
import cors from "cors"
import {xss} from "express-xss-sanitizer"


const app=express();
app.use(express.json());
app.use(cors({
  origin:process.env.FRONTEND_URL,
  credentials:true,
  methods:["GET","POST","PUT","DELETE","OPTIONS"]
}))
app.use(xss());
app.use(cookieParser());
app.use("/api/auth",userRoutes);//zod


export default app;