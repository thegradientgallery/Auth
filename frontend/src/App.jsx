import React, { useEffect } from "react";


import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ToastContainer } from "react-toastify";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import VerifyOtp from "./pages/VerifyOtp";


import {
  logoutUser,
  verifyUser,
  setUser
} from "./redux/authSlice";
import ProtectedRoute from "./pages/ProtectedRoute";
import Verify from "./pages/Verify";
import Dashboard from "./pages/Dashboard";

export const serverUrl = import.meta.env.VITE_SERVER_URL;
const App = () => {
  const dispatch = useDispatch();
  const { loading ,isAuthenticated} = useSelector((state) => state.auth);

  useEffect(() => {
    const checkUser = async () => {
      const user = await verifyUser();

      if (user) {
        dispatch(setUser(user));
      } else {
        dispatch(logoutUser());
      }
    };

    checkUser();
  }, [dispatch]);

  if (loading) {
    return <h2>Loading...</h2>;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
         <ProtectedRoute><Home/></ProtectedRoute>
          }
          
        />

        <Route path="/login" element={isAuthenticated ? <Navigate to="/" replace /> : <Login />}/>
        <Route path="/register"  element={isAuthenticated ? <Navigate to="/" replace /> : <Register />}/>
           <Route path="/verifyotp"  element={isAuthenticated ? <Navigate to="/" replace /> : <VerifyOtp />}/>
            <Route path="/token/:token"  element={isAuthenticated ? <Navigate to="/" replace /> : <Verify />}/>

             <Route
          path="/dashboard"
          element={
         <ProtectedRoute><Dashboard/></ProtectedRoute>
          }
          
        />
      </Routes>

      <ToastContainer />
    </BrowserRouter>
  );
};

export default App;