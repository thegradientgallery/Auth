
import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { serverUrl } from '../App';
import { toast } from 'react-toastify';
import { setUser } from '../redux/authSlice';
import { useDispatch } from 'react-redux';

const VerifyOtp = () => {
  const navigate = useNavigate();

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
    const dispatch=useDispatch();
useEffect(() => {
  const email = localStorage.getItem("email");

  const expiryTime = localStorage.getItem("otpExpiry");

  if (!email || !expiryTime || Date.now() > Number(expiryTime)) {
    localStorage.removeItem("email");
    localStorage.removeItem("otpExpiry");

    navigate("/login", { replace: true });
  }
}, [navigate]);

  const submitHandler = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const email = localStorage.getItem("email");

      const { data } = await axios.post(
        `${serverUrl}/api/auth/verify`,
        {
          otp,
          email:email
        },
        {withCredentials:true}
       
      );

      toast.success(data.message);

      localStorage.removeItem("email");
 dispatch(setUser(data.user));
      navigate("/");

    } catch (error) {
      console.log("OTP verification error:", error);

      toast.error(
        error.response?.data?.message ||
        error.message ||
        "Something went wrong!"
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="text-gray-600 body-font">
      <div className="container px-5 py-24 mx-auto flex flex-wrap items-center justify-center">

        <form
          onSubmit={submitHandler}
          className="lg:w-2/6 md:w-1/2 bg-gray-100 rounded-lg p-8 flex flex-col w-full mt-10 md:mt-0 mx-auto"
        >

          <h2 className="text-gray-900 text-lg font-medium title-font mb-5">
            Verify OTP
          </h2>

          <div className="relative mb-4">
            <label htmlFor="otp" className="leading-7 text-sm text-gray-600">
              Enter OTP
            </label>

            <input
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              type="text"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              id="otp"
              name="otp"
              placeholder="Enter 6-digit OTP"
              className="w-full bg-white rounded border border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 text-base outline-none text-gray-700 py-1 px-3 leading-8 transition-colors duration-200 ease-in-out"
            />
          </div>

          <button
            type="submit"
            disabled={loading || otp.length !== 6}
            className="cursor-pointer text-white bg-indigo-500 border-0 py-2 px-8 hover:bg-indigo-600 rounded text-lg disabled:opacity-50"
          >
            {loading ? "Verifying OTP..." : "Verify OTP"}
          </button>

          <Link
            className="text-xs text-gray-500 mt-3 cursor-pointer"
            to="/login"
          >
            Go to Login Page
          </Link>

        </form>
      </div>
    </section>
  );
};

export default VerifyOtp;
