import React from 'react'
import { useSelector } from 'react-redux';
import { Navigate, replace, useNavigate } from 'react-router-dom';

const ProtectedRoute = ({children}) => {
   const {isAuthenticated,loading}=useSelector((state)=>state.auth);

    if(loading){
    return <h2>Loading...</h2>
   }

   if(!isAuthenticated){
return <Navigate to="/login" replace />;
   }
  return children
}

export default ProtectedRoute