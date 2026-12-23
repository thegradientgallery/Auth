
import { createClient } from "redis";
import dotenv from "dotenv";
dotenv.config();

export const redisclient = createClient({
  url: process.env.REDIS_URL
});

// Listen for Redis errors
redisclient.on("error", (err) => {
  console.error("Redis Error:", err);
});

export const connectRedis = async () => {
  try {
    await redisclient.connect();
    console.log("Redis Connected");

  } catch (error) {
    console.error("Redis Connection Failed:", error);
    throw error;
  }
};
