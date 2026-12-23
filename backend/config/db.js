import mongoose from "mongoose"
import { configDotenv } from "dotenv";configDotenv();

export const connectDB=async()=>{
  try {
      await mongoose.connect(process.env.MONGO_URI,{
    dbName:"Auth"
  });
  console.log("Db connected");
  } catch (error) {
    console.log("Db error",error)
  }

}