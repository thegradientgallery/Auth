
import axios from 'axios';
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom';
import { serverUrl } from '../App';
import { toast } from 'react-toastify';


const Login = () => {
  const [email, setEmail] = useState("");
  const [password,setPassword] = useState("");
  const[loading,setLoading]=useState(false);

  const navigate=useNavigate();
  
  const submitHandler=async(e)=>{
    e.preventDefault();
    console.log(email,password);
    try {
      setLoading(true);
      const {data}=await axios.post(`${serverUrl}/api/auth/login`,{
        email,password
      },{
        withCredentials:true
      });
     

      console.log(data);
      toast.success(data.message);
      const expiryTime = Date.now() + 5 * 60 * 1000; 

localStorage.setItem("email", email);
localStorage.setItem("otpExpiry", expiryTime);
       navigate("/verifyotp")
    } catch (error) {
      console.log("Login error",error)
      toast.error(error.response?.data?.message || 
    error.message || 
    "Something went wrong!");
    }finally{
      setLoading(false);
    }
  }

  return (
 <section className="text-gray-600 body-font">
  <div className="container px-5 py-24 mx-auto flex flex-wrap items-center justify-center">

    <form
      onSubmit={submitHandler}
      className="lg:w-2/6 md:w-1/2 bg-gray-100 rounded-lg p-8 flex flex-col w-full mt-10 md:mt-0 mx-auto"
    >

      <h2 className="text-gray-900 text-lg font-medium title-font mb-5">
        Login
      </h2>

      <div className="relative mb-4">
        <label htmlFor="email" className="leading-7 text-sm text-gray-600">
          Email
        </label>

        <input
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
          id="email"
          name="email"
          className="w-full bg-white rounded border border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 text-base outline-none text-gray-700 py-1 px-3 leading-8 transition-colors duration-200 ease-in-out"
        />
      </div>

      <div className="relative mb-4">
        <label htmlFor="password" className="leading-7 text-sm text-gray-600">
          Password
        </label>

        <input
          minLength={8}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          type="password"
          id="password"
          name="password"
          className="w-full bg-white rounded border border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 text-base outline-none text-gray-700 py-1 px-3 leading-8 transition-colors duration-200 ease-in-out"
        />
      </div>

      <button
        className="cursor-pointer text-white bg-indigo-500 border-0 py-2 px-8 hover:bg-indigo-600 rounded text-lg"
        disabled={loading}
      >
        {loading ? "Submitting credentials..." : "Login"}
      </button>

      <Link
        className="text-xs text-gray-500 mt-3 cursor-pointer"
        to="/register"
      >
        Don't have an Account?
      </Link>

    </form>
  </div>
</section>
  )
}

export default Login