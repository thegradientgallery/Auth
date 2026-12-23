import jwt from "jsonwebtoken"
import { redisclient } from "../config/connectRedis.js";
import { User } from "../models/user.model.js";
import { isSessionActive } from "../config/jwtToken.js";
export const isAuth=async(req,res,next)=>{
  try {
    const token=req.cookies.access_token;

    if(!token){
      return res.status(403).json({
      message:"Token Missing"
    })
    }

    const decodedData=await jwt.verify(token,process.env.JWT_SECRET);
     if(!decodedData){
      return res.status(403).json({
      message:"Token Expired"
    });
    };

    const sessionActive=await isSessionActive(
      decodedData.id,decodedData.sessionId
    );

    if(!sessionActive){
      res.clearCookie("access_token");
   res.clearCookie("refresh_token");
   res.clearCookie("csrf_Token")

      return res.status(401).json({
        message:"Session Expired"
      })
    }

    const cachedUser=await redisclient.get(`user:${decodedData.id}`);

    if(cachedUser){
req.user=JSON.parse(cachedUser)
req.sessionId=decodedData.sessionId
return next();
    }

    const user=await User.findById(decodedData.id).select("-password");
  if(!user){
      return res.status(400).json({
      message:"Register or Login"
    })
  }

  await redisclient.setEx(`user:${user._id}`,3600,JSON.stringify(user));

  req.user=user;
  req.sessionId=decodedData.sessionId
  next();




  }catch (error) {
    console.log(`Is auth error ${error}`)
    return res.status(500).json({
      message:"Internal server error"
    })
  }
}

export const authorizedAdmin=async(req,res,next)=>{
 const user=req.user;
next();
 if(user.role!=="admin"){
  return res.status(401).json({
    message:"You are not allowed for this activity"
  })
 }
}
