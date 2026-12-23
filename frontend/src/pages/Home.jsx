
import axios from "axios";
import React from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../apiInterceptor";

const Home = () => {
  const { user } = useSelector((state) => state.auth);
 console.log(user);


 const handleLogout = async () => {
  try {
    const { data } = await api.post("/api/auth/logout");

    console.log(data);

    window.location.href = "/login";

  } catch (error) {
    console.log(error.response?.data || error.message);
  }
};
  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 md:px-12 py-5 bg-slate-900 border-b border-slate-800">

        <h2 className="text-2xl font-bold text-sky-400">
          MyApp
        </h2>

        <div className="flex items-center gap-4">

          {user && user.role === "admin" && (
            <Link
              to="/dashboard"
              className="px-5 py-2.5 rounded-lg bg-slate-700 text-white font-medium hover:bg-slate-600 transition duration-300 cursor-pointer"
            >
              Dashboard
            </Link>
          )}

          <button
            onClick={handleLogout}
            className="px-5 py-2.5 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 transition duration-300 cursor-pointer"
          >
            Logout
          </button>

        </div>
      </nav>

      {/* Main Content */}
      <main className="min-h-[80vh] flex flex-col justify-center items-center text-center px-4">

        <h1 className="text-4xl md:text-5xl font-bold text-slate-100">
          Welcome Back!
        </h1>

        <p className="mt-4 text-lg text-slate-400">
          You are successfully logged in.
        </p>

     {user && (
  <div className="mt-8 bg-slate-900 border border-slate-800 rounded-xl p-6 w-full max-w-sm">
    <h2 className="text-xl font-semibold text-sky-400 mb-3">
      {user.name}
    </h2>

    <p className="text-slate-300">
      Email: <span className="text-white">{user.email}</span>
    </p>

    <p className="text-slate-300 mt-2">
      Role: <span className="text-white">{user.role}</span>
    </p>
  </div>
)}

      </main>
    </div>
  );
};

export default Home;
