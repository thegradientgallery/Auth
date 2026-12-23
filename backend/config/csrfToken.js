import crypto from "crypto"
import { redisclient } from "./connectRedis.js";


export const generateCsrfToken=async(userId,res)=>{const isProduction = process.env.NODE_ENV === "production";
  const csrfToken=crypto.randomBytes(32).toString("hex");

  const csrfKey=`csrf:${userId}`;

  await redisclient.setEx(csrfKey,300,csrfToken)

  res.cookie("csrf_Token",csrfToken,{
    httpOnly: false,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  maxAge: 5 * 60 * 1000,
  path: "/"
  });
  return csrfToken
};

export const verifycsrfToken =async(req,res,next)=>{
  if(req.method=="GET"){
    return next();
  }
const userId=req.user?._id
  if(!userId){
    return res.status(401).json({
      message:"User not authenticated"
    })
  };
  const clientToken=req.headers["x-csrf-token"];

  if(!clientToken){
     return res.status(403).json({
      message:"Csrf Token Missing",
      code:"CSRF_TOKEN_MISSING"
    })
  }

  const csrfKey=`csrf:${userId}`;

  const storedToken=await redisclient.get(csrfKey);

  if(!storedToken){
    return res.status(403).json({
      message:"Csrf Token Expired",
      code:"CSRF_TOKEN_EXPIRED"
    })
  }

  if(storedToken!==clientToken){
      return res.status(403).json({
      message:"Csrf Token Invalid",
      code:"CSRF_TOKEN_INVALID"
    })
  }

  next();}

  export const revokeCSRFToken=async(userId)=>{
    const csrfKey=`csrf:${userId}`;
    await redisclient.del(csrfKey);
  };

  export const refreshCSRFToken=async(userId,res)=>{
    await revokeCSRFToken(userId);
    return await generateCsrfToken(userId,res);
  }
