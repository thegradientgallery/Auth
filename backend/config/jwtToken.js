import jwt from "jsonwebtoken"
import { configDotenv } from "dotenv";
import { redisclient } from "./connectRedis.js";
import { generateCsrfToken, revokeCSRFToken } from "./csrfToken.js";
configDotenv();
import crypto from "crypto";


export const generateToken=async(id,res)=>{
  const isProduction = process.env.NODE_ENV === "production";
  const sessionId=crypto.randomBytes(16).toString("hex");

  const accessToken=await jwt.sign({id,sessionId},process.env.JWT_SECRET,{expiresIn:"15m"});

  const refreshToken=await jwt.sign({id,sessionId},process.env.REFRESH_SECRET,{expiresIn:"7d"});

  const refreshTokenKey=`refresh_token:${id}`;
  const activeSessionKey=`active_session:${id}`;
  const sessionDataKey=`session:${sessionId}`;

  const existingSession=await redisclient.get(activeSessionKey);
  if(existingSession){
    await redisclient.del(`session:${existingSession}`);
    await redisclient.del(refreshTokenKey)
  }

  const sessionData={
    userId:id,
    sessionId,
    createdAt:new Date().toISOString(),
    lastActivity: new Date().toISOString(),
  }

  await redisclient.setEx(refreshTokenKey,7*24*60*60,refreshToken);
  await redisclient.setEx(sessionDataKey,7*24*60*60,JSON.stringify(sessionData));
await redisclient.setEx(
  activeSessionKey,
  7 * 24 * 60 * 60,
  sessionId
);

  res.cookie("access_token",accessToken,{
    httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  maxAge: 15 * 60 * 1000,
  path: "/"
  });
  res.cookie("refresh_token",refreshToken,{
      httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/"

  });

  const csrfToken=await generateCsrfToken(id,res);  

return {
  accessToken,
  refreshToken,
  sessionId,
  csrfToken
};
}

export const verifyRefreshToken=async(refreshToken)=>{
  const decode=await jwt.verify(refreshToken,process.env.REFRESH_SECRET);

  const stored=await redisclient.get(`refresh_token:${decode.id}`);

  if(stored!==refreshToken){
    return null;
  }

  const activeSessionId=await redisclient.get(`active_session:${decode.id}`);


  if(activeSessionId!==decode.sessionId){
    return null;
  }

  const sessionData=await redisclient.get(`session:${decode.sessionId}`);

  if(!sessionData){
    return null;
  }
  const parsedSessionData=JSON.parse(sessionData);
   parsedSessionData.lastActivity=new Date().toISOString();

   await redisclient.setEx(`session:${decode.sessionId}`,7*24*60*60,JSON.stringify(parsedSessionData));

   return decode;

};

export const generateAccessToken=async(id,res,sessionId)=>{
   const isProduction = process.env.NODE_ENV === "production";
   const accessToken=await jwt.sign({id,sessionId},process.env.JWT_SECRET,{expiresIn:"15m"});
     res.cookie("access_token",accessToken,{
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/"
  });
}

export const revokeRefreshToken=async(userId)=>{
  const activeSessionId=await redisclient.get(`active_session:${userId}`);

  await redisclient.del(`refresh_token:${userId}`);
  await redisclient.del(`active_session:${userId}`);

  if(activeSessionId){
    await redisclient.del(`session:${activeSessionId}`);
  }

  await revokeCSRFToken(userId)
}


export const isSessionActive = async (userId, sessionId) => {
  const activeSession = await redisclient.get(
    `active_session:${userId}`
  );

  const sessionData = await redisclient.get(
    `session:${sessionId}`
  );

  if (!activeSession || !sessionData) {
    return false;
  }

  return activeSession === sessionId;
};
