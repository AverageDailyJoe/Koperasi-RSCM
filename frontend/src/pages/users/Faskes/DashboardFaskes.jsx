import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom"; // Import Link for navigation
import { SampleContext } from "../../../contexts/SampleContext"; // Adjust the import path as necessary
import { UserContext } from "../../../contexts/UserContext"; // Adjust the import path as necessary
import { getSamples } from "../../../controllers/samplesController"; // Adjust the import path as necessary
import TodaysSamplesList from "./TodaySamplesList";
import UserSamplesChart from "./UserSamplesChart";

const DashboardFaskes = () => {
  const { samples, setSamples } = useContext(SampleContext);
  const [allSamples, setAllSamples] = useState([]);
  const { user } = useContext(UserContext); // Add this line to get the logged-in user
  const [navOpen, setNavOpen] = useState(false);
  const [error, setError] = useState(null);

  const openNav = () => {
    setNavOpen(true);
  };

  const closeNav = () => {
    setNavOpen(false);
  };

  // Loading state
  const [loading, setLoading] = useState(true);
  const [todaySamples, setTodaySamples] = useState([]);

  // Grab all the samples on page load
  useEffect(() => {
    const fetchAllSamples = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/samples/user", {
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
      <section className={`min-h-screen bg-gray-50 transition-all duration-300 ${navOpen ? 'pl-64' : 'pl-0'}`}>
      {/* Sidebar Overlay */}
      {navOpen && (
        <div 
          className="fixed inset-0 bg-opacity-50 z-30"
          onClick={closeNav}
        />
      )}
  
      {/* Burger Icon */}
      <button
        onClick={openNav}
        className="fixed z-40 p-3 top-4 left-4 "
      >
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
      {/*<div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg rounded-lg p-6 mb-6">
        <h1 className="text-3xl font-bold">Halo {user.nama}</h1>
      </div>*/}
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
              to="/register-samples"
              className="block py-3 px-4 rounded-lg hover:bg-blue-50 hover:text-blue-600 text-gray-700 transition-colors"
            >
              <span className="flex items-center">
                <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                </svg>
                Sample Baru
              </span>
            </Link>
            <Link
              to="/my-sample"
              className="block py-3 px-4 rounded-lg hover:bg-blue-50 hover:text-blue-600 text-gray-700 transition-colors"
            >
              <span className="flex items-center">
                <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                List Sample
              </span>
            </Link>
            {/*<Link
              to="/faskes-result"
              className="block py-3 px-4 rounded-lg hover:bg-blue-50 hover:text-blue-600 text-gray-700 transition-colors"
            >
              <span className="flex items-center">
                <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Result Sample
              </span>
            </Link>
            <Link
              to="/faskes-report"
              className="block py-3 px-4 rounded-lg hover:bg-blue-50 hover:text-blue-600 text-gray-700 transition-colors"
            >
              <span className="flex items-center">
                <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Rekap Laporan
              </span>
      </Link>*/}
          </div>
        </div>
      </div>

      {/* Header */}
      <h1 className="text-3xl font-extrabold text-gray-900 mb-6 text-center">
        Sistem Informasi Penjadwalan TSHN
      </h1>
      {/* User Samples Chart */}
      <UserSamplesChart samples={allSamples} /> {/* Pass samples as prop */}
      {/* Today's Samples List */}
      <TodaysSamplesList samples={allSamples} /> {/* Pass samples as prop */}
    </section>
    </section>
  );
};

export default DashboardFaskes;
