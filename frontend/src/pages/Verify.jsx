import axios from 'axios';
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { serverUrl } from '../App';

const Verify = () => {

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const params = useParams();
  const navigate = useNavigate();

  async function verifyUser() {
    try {

      const { data } = await axios.post(
        `${serverUrl}/api/auth/verify/${params.token}`,
        {},
        {
          withCredentials: true
        }
      );

      setSuccess("Verified! Go to login page.");

      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 2000);

    } catch (err) {

      console.log(err);

      setError(
        err.response?.data?.message ||
        "Verification failed. Something went wrong."
      );

      setTimeout(() => {
        navigate("/register", { replace: true });
      }, 2000);

    }
  }

  useEffect(() => {
    verifyUser();
  }, []);

  return (
    <div className='w-50 m-auto mt-48'>

      {success && (
        <p className='text-green-500 text-2xl'>
          {success}
        </p>
      )}

      {error && (
        <p className='text-red-500 text-2xl'>
          {error}
        </p>
      )}

    </div>
  );
};

export default Verify;