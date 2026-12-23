import express from "express"
import { adminController, login, logout, myProfile, otpVerify, refreshCSRF, refreshToken, register, verifyUser } from "../controlllers/userController.js";
import { authorizedAdmin, isAuth } from "../../middlewares/isAuth.js";
import { verifycsrfToken } from "../../config/csrfToken.js";


export const userRoutes=express.Router();

userRoutes.post("/register",register);
userRoutes.post("/verify/:token",verifyUser);
userRoutes.post("/login",login);
userRoutes.post("/verify",otpVerify);
userRoutes.get("/me",isAuth,myProfile);
userRoutes.post("/logout",isAuth,verifycsrfToken,logout);
userRoutes.post("/refresh",refreshToken);
userRoutes.post("/refresh-csrf",isAuth,refreshCSRF);
userRoutes.get("/admin",isAuth,authorizedAdmin,adminController);

