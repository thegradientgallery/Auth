
import React, { useEffect, useState } from 'react';
import api from '../apiInterceptor';
import { serverUrl } from '../App';

const Dashboard = () => {

  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);

  async function fetchAdminData() {
    try {
      const { data } = await api.get(
        `${serverUrl}/api/auth/admin`,
        { withCredentials: true }
      );

      setContent(data.message);
    } catch (error) {
      console.log(error);
      setContent("Unable to load admin data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAdminData();
  }, []);

  return (
    <div className="min-h-screen bg-[#09090b] text-white px-6 py-10">

      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-12">

          <div>
            <p className="text-sm text-indigo-400 font-medium tracking-widest uppercase mb-2">
              Administration
            </p>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Admin Dashboard
            </h1>

          
          </div>


        </div>

        
        

        <div className="bg-linear-to-br from-indigo-500/10 via-zinc-900 to-purple-500/10 border border-zinc-800 rounded-2xl p-8 sm:p-10">

          <div className="flex items-center gap-3 mb-6">

            <div className="w-11 h-11 rounded-xl bg-indigo-500/20 flex items-center justify-center">
              <span className="text-xl">👋</span>
            </div>

         
          </div>

          {loading ? (

            <div className="flex items-center gap-3 text-zinc-400">
              <div className="w-5 h-5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
              Loading dashboard...
            </div>

          ) : (

            <div className="bg-black/30 border border-zinc-800 rounded-xl p-5">

              <p className="text-xs text-zinc-500 uppercase tracking-wider mb-2">
                Server Response
              </p>

              <p className="text-lg text-indigo-300 font-medium">
                {content}
              </p>

            </div>

          )}

        </div>

    

      </div>

    </div>
  );
};

export default Dashboard;
