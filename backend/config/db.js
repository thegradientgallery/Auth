
import mongoose from "mongoose";
import { configDotenv } from "dotenv";
configDotenv();
export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      dbName: "Auth"
    });

    console.log("MongoDB Connected");

  } catch (error) {
    console.error("MongoDB Connection Error:", error);
    throw error;
  }
};
