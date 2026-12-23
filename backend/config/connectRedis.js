import { createClient } from "redis"
import { configDotenv } from "dotenv";configDotenv();

 export const redisclient = createClient({
url:process.env.REDIS_URL
});

redisclient.on("error", function(err) {
  throw err;
});

export const connectRedis=async()=>{
  await redisclient.connect();
  console.log("Redis Connected");
}

