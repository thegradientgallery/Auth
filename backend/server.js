import { connectRedis } from "./config/connectRedis.js";
import { connectDB } from "./config/db.js";
import app from "./src/app.js";
import dotenv from "dotenv";
dotenv.config();

app.listen(process.env.PORT,async()=>{
  await connectDB();
  await connectRedis();
  console.log("Server Started")
})