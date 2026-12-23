import sanitize from "mongo-sanitize"
import { User } from "../../models/user.model.js";
import { registerzod } from "../../config/registerzod.js";
import { redisclient } from "../../config/connectRedis.js";
import crypto from "crypto";
import bcrypt, { compare } from "bcrypt";
import { sendMail } from "../../config/sendMail.js";
import { getVerifyEmailHtml } from "../../config/getVerifyEmailHtml.js";
import { configDotenv } from "dotenv";import { loginzod } from "../../config/loginZod.js";
import { getOtpHtml } from "../../config/getOtpHtml.js";
import { generateAccessToken, generateToken, revokeRefreshToken, verifyRefreshToken } from "../../config/jwtToken.js";
import { generateCsrfToken } from "../../config/csrfToken.js";
configDotenv();
export const register=async(req,res)=>{
  try {
    const sanitizedBody=sanitize(req.body);
    const validation=registerzod.safeParse(sanitizedBody);

   const errors = {};

if (!validation.success) {
  validation.error.issues.forEach((err) => {
    errors[err.path[0]] = err.message;
  });
   return res.status(409).json({
           message: errors
      })
}

    const {name,email,password}=validation.data;
       

    const rateLimitKey=`register-limit-key:${req.ip}:${email}`;

    
   if(await redisclient.get(rateLimitKey)){
     return res.status(429).json({
           message: "Too Many Request try again later"
      })
   }


    const existingUser= await User.findOne({email});

   if(existingUser){
       return res.status(409).json({
           message: "Email already registered"
      })
   }
 
   const hashPassword= await bcrypt.hash(password,12);

   const token= crypto.randomBytes(32).toString('hex');

   const data={email:email,password:hashPassword,name:name}

   await redisclient.set(token,JSON.stringify(data),{EX:300});

   const subject="Verify your email Id"
  const html=getVerifyEmailHtml({email,token});

  await sendMail({email,subject,html});

  await redisclient.set(rateLimitKey,"true",{EX:60});

  return res.json({
    message:"If your email is valid email verification link is send , It will expire in 5 minutes"
  })

  } catch (error) {
    return res.status(500).json({
      message:"Internal server error"
    })
  }
}

export const verifyUser=async(req,res)=>{
  try {
    const {token}=req.params;

    console.log(token);
    if(!token){
      return res.status(400).json({
      message:"Verification token is required"
    });
    }

    const findtoken=await redisclient.get(token);
    if(!findtoken){
       return res.status(400).json({
      message:"No data Available"
    });
    }
     
    const data=JSON.parse(findtoken);

  
;

  const newUser=await User.create({
    name:data.name,email:data.email,password:data.password
  })
    await redisclient.del(token)

  return res.status(201).json({
    message:"Successfull Registration",
    data:{
        name:newUser.name,email:newUser.email,password:newUser.password,_id:newUser._id
    }
  })
  } catch (error) {
        console.error("Verification error:", error);
     return res.status(500).json({
      message:"Internal server error"
    });
  }
}

export const login=async(req,res)=>{
  try {
    const sanitizeBody=sanitize(req.body);
    const validation=loginzod.safeParse(sanitizeBody);
     const errors = {};

if (!validation.success) {
  validation.error.issues.forEach((err) => {
    errors[err.path[0]] = err.message;
  });
   return res.status(409).json({
           message: errors
      })
}
   
const{email,password}=validation.data;

 const loginlimitkey=`login-rate-limit:${req.ip}:${email}`

 if(await redisclient.get(loginlimitkey)){
     return res.status(429).json({
           message: "Too Many Request try again later"
      })
 }

    
 const findUser=await User.findOne({email})
  if(!findUser){
    return res.status(400).json({
      message:"Invalid Credentials"
    })
  }

   const comparePassword=await bcrypt.compare(password,findUser.password);

   if(!comparePassword){
    return res.status(400).json({
      message:"Invalid Credentials"
    })
  }

  const otp=Math.floor(100000 + Math.random()*900000).toString();
   const otpKey=`otp:${email}`;
     

   await redisclient.set(otpKey,JSON.stringify(otp),{EX:300});

   const subject=`Otp for Verification`;

   const html=getOtpHtml({email,otp});

   await sendMail({subject,email,html})

    await redisclient.set(loginlimitkey,"true",{EX:60});

    
  return res.json({
    message:"On your email a otp is send, It will expire in 5 minutes"
  })
  } catch (error) {
       console.error("Login error:", error);
     return res.status(500).json({
      message:"Internal server error"
    });
  }
}

export const otpVerify=async(req,res)=>{
  try {

    const {email,otp}=req.body;

    if(!email||!otp){
       return res.status(400).json({
      message:"Please Fill All Details"
    });
    }
       const otpKey=`otp:${email}`;

    const redisotpset=await redisclient.get(otpKey);

    if(!redisotpset){
       return res.status(400).json({
      message:"otp Expired"
    });
    }

    const storedOtp=JSON.parse(redisotpset);

    if(storedOtp!=otp){
       return res.status(400).json({
      message:"otp is wrong"
    });
    }

    await redisclient.del(otpKey);

   const user=await User.findOne({email});

   const tokenData =await generateToken(user._id,res);

   return res.status(200).json({
    message:"Successfull Login",
    user,
    sessionInfo:{
      sessionId:tokenData.sessionId,
      loginToken:new Date().toISOString(),
      csrfToken:tokenData.csrfToken
    }
   })
    
  } catch (error) {
       console.error("otpVerify error:", error);
     return res.status(500).json({
      message:"Internal server error"
    });
  }
};

export const myProfile=async(req,res)=>{
  try {
    const user=req.user;

    const sessionId=req.sessionId;

    const sessionData=await redisclient.get(`session:${sessionId}`);

    let sessionInfo=null;

    if(sessionData){
      const parsedSession=JSON.parse(sessionData);
      sessionInfo={
        loginTime:parsedSession.createdAt,
        lastActivity:parsedSession.lastActivity
      }
    }

     return res.status(200).json({
      message:"User Fetched ",
      data:user,sessionInfo
     })
  } catch (error) {
    console.error("myprofile error:", error);
     return res.status(500).json({
      message:"Internal server error"
    });
  }
}

export const refreshToken=async(req,res)=>{
  try {
    const refreshToken=req.cookies.refresh_token;
    
    if(!refreshToken){
      return res.status(500).json({
      message:"Refresh Token Not Found"
    });
    }

    const decode=await verifyRefreshToken(refreshToken);

    if(!decode){
        res.clearCookie("access_token");
   res.clearCookie("refresh_token");
   res.clearCookie("csrf_Token")
      return res.status(500).json({
      message:"refresh token is invalid"
    });
    };

    await generateAccessToken(decode.id,res,decode.sessionId);

    return res.status(200).json({
      message:"new access tokken"
    })

  } catch (error) {
    console.error("refreshrefreshToken error:", error);
     return res.status(500).json({
      message:"Internal server error"
    });
  }
}

export const logout=async(req,res)=>{
  const userId=req.user._id;
  await revokeRefreshToken(userId);

  res.clearCookie("access_token");
   res.clearCookie("refresh_token");
   res.clearCookie("csrf_Token")

   await redisclient.del(`user:${userId}`);

res.json({
  message:"Logout Successfull"
})

};


export const refreshCSRF=async(req,res)=>{
  const userId=req.user._id;
  const newCSRFToken=await generateCsrfToken(userId,res);
  res.json({
    message:"CSRF token refreshed successfully",
    csrfToken:newCSRFToken
  })
};

export const adminController=async(req,res)=>{
  res.json({
    message:"Hello Admin"
  })
}