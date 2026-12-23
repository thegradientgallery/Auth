
import dotenv from "dotenv";
dotenv.config();

import { connectRedis } from "./config/connectRedis.js";
import { connectDB } from "./config/db.js";
import app from "./src/app.js";

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    
    await connectDB();
    console.log("MongoDB connected");

   
    await connectRedis();
    console.log("Redis connected");

    
    app.listen(PORT, () => {
      console.log(`Server started on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
}

startServer();
