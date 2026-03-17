import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom"; // Import Link for navigation
import { SampleContext } from "../../../contexts/SampleContext";
import { UserContext } from "../../../contexts/UserContext";
import TodaysSamplesList from "./TodaySamplesList";
import UserSamplesChart from "./UserSamplesChart";

const DashboardAnalis = () => {
  // Use sample and user context
  const { samples, setSamples } = useContext(SampleContext);
  const { user } = useContext(UserContext);
  const [allSamples, setAllSamples] = useState([]);
  // Loading state
  const [todaySamples, setTodaySamples] = useState([]);
  // Set open menu state
  const [navOpen, setNavOpen] = useState(false);
  const [error, setError] = useState(null);

  const openNav = () => {
    setNavOpen(true);
  };

  const closeNav = () => {
    setNavOpen(false);
  };

  const [loading, setLoading] = useState(true);
  // Grab all the samples on page load
  useEffect(() => {
    const fetchAllSamples = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/samples/", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || "Failed to fetch samples data");
        }

        const data = await res.json();
        const samples = Array.isArray(data.samples)
          ? data.samples
          : Array.isArray(data.userSamples)
          ? data.userSamples
          : [];
        setAllSamples(samples);
      } catch (err) {
        setError(err.message);
        console.error("Error fetching all samples:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllSamples();
  }, []); // Fetch all samples once on mount

  if (loading) {
    return (
      <div className="flex items-center justify h-screen text-xl text-gray-700">
        Loading dashboard data...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center text-red-700 bg-red-100 rounded-lg max-w-2xl mx-auto mt-10">
        Error loading dashboard: {error}
      </div>
    );
  }

  return (
    <section className="card p-6 bg-white shadow-md rounded-lg">
      <section
        className={`min-h-screen bg-gray-50 transition-all duration-300 ${
          navOpen ? "pl-64"  : "pl-0"
        }`}
      >
        {/* Sidebar Overlay */}
        {navOpen && (
          <div
            className="fixed inset-0 bg-opacity-50 z-30"
            onClick={closeNav}
          />
        )}
        {/* Burger Icon */}
        <button onClick={openNav} className="fixed z-40 p-3 top-4 left-4 ">
          <svg
            className="h-6 w-6 text-gray-700"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>

        {/* Side Navigation */}
        <div
          id="mySidenav"
          className={`fixed h-full top-0 left-0 bg-white shadow-xl transition-all duration-300 z-40 ${
            navOpen ? "w-64" : "-translate-x-full"
          }`}
        >
          <div className="h-full flex flex-col">
            <div className="p-4 border-b">
              <button
                onClick={closeNav}
                className="absolute top-3 right-4 text-gray-500 hover:text-gray-700 text-2xl"
              >
                &times;
              </button>
              <h2 className="text-xl font-semibold text-gray-800 mt-2">Menu</h2>
            </div>
            <div className="p-4 flex-1 space-y-1">
              <Link
                to="/ana-search-samples"
                className="block py-3 px-4 rounded-lg hover:bg-blue-50 hover:text-blue-600 text-gray-700 transition-colors"
              >
                <span className="flex items-center">
                  <svg
                    className="w-5 h-5 mr-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="m15.75 15.75-2.489-2.489m0 0a3.375 3.375 0 1 0-4.773-4.773 3.375 3.375 0 0 0 4.774 4.774ZM21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                    />
                  </svg>
                  
                  Cari Sample
                </span>
              </Link>
              <Link
                to="/result-entry"
                className="block py-3 px-4 rounded-lg hover:bg-blue-50 hover:text-blue-600 text-gray-700 transition-colors"
              >
                <span className="flex items-center">
                  <svg
                    className="w-5 h-5 mr-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25ZM6.75 12h.008v.008H6.75V12Zm0 3h.008v.008H6.75V15Zm0 3h.008v.008H6.75V18Z"
                    />
                  </svg>
                  Sample
                </span>
              </Link>
            </div>
          </div>
        </div>
        
        {/* Dashboard Header */}
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg rounded-lg p-6 mb-6">
          <h1 className="text-3xl font-bold">
            {" "}
            Sistem Informasi Penjadwalan TSHN
          </h1>
        </div>

        {/* Header */}
        <h1 className="text-3xl font-extrabold text-gray-900 mb-6 text-left">
          Halo {user.nama}
        </h1>
        <UserSamplesChart samples={allSamples} />
        <TodaysSamplesList samples={allSamples} /> {/* Pass samples as prop */}

      </section>
    </section>
  );
};

export default DashboardAnalis;
