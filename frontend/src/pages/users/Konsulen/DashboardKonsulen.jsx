import { useContext, useEffect, useState } from "react";
import { SampleContext } from "../../../contexts/SampleContext"; // Adjust the import path as necessary
import { getSamples } from "../../../controllers/samplesController"; // Adjust the import path as necessary
import { UserContext } from "../../../contexts/UserContext";
import { Link } from "react-router-dom"; // Ensure Link is imported

const DashboardKonsulen = () => {
  const { samples, setSamples } = useContext(SampleContext);
  const { user } = useContext(UserContext);
  
  const [loading, setLoading] = useState(true);
  const [todaySamples, setTodaySamples] = useState([]);
  const [error, setError] = useState(null);
  const [navOpen, setNavOpen] = useState(false);

  const openNav = () => {
    setNavOpen(true);
  };

  const closeNav = () => {
    setNavOpen(false);
  };

  useEffect(() => {
    const fetchSamples = async () => {
      setLoading(true);
      setError(null); // Reset error state before fetching
      try {
        const data = await getSamples();
        const today = new Date().toISOString().split("T")[0];

        const filteredSamples = data.samples.filter(sample => {
          const sampleDate = new Date(sample.tanggalPemeriksaan).toISOString().split("T")[0];
          return sampleDate === today;
        });

        setTodaySamples(filteredSamples);
        setSamples(data.samples);
      } catch (error) {
        console.error("Error fetching samples:", error);
        setError("Failed to load samples. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchSamples();
  }, [setSamples]);

  return (
    <section className="card p-6 bg-white shadow-md rounded-lg">
      <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg rounded-lg p-6 mb-6">
        <h1 className="text-3xl font-bold">Dashboard Konsulen</h1>
      </div>  
      <h1 className="title text-2xl font-bold mb-4">Sample Hari ini</h1>

      {/* Burger Icon */}
            <button
              onClick={openNav}
              className="fixed z-50 p-2 top-4 left-4 text-gray-700 hover:text-gray-900"
            >
              <svg
                className="h-6 w-6"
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
              className={`fixed h-full top-0 left-0 bg-white shadow-lg overflow-x-hidden transition-all duration-300 z-40
                        ${navOpen ? "w-64" : "w-0"}`}
            >
              <button
                onClick={closeNav}
                className="absolute top-2 right-4 text-gray-500 hover:text-gray-700 text-3xl"
              >
                &times;
              </button>
              <div className="p-4 pt-16">
                <div className="space-y-2">
                  <Link
                    to="/authorize"
                    className="block py-2 px-3 hover:bg-gray-100 rounded"
                  >
                    Authorize Sample
                  </Link>
                  <Link
                    to="/konsulen-report"
                    className="block py-2 px-3 hover:bg-gray-100 rounded"
                  >
                    Report
                  </Link>
                </div>
              </div>
            </div>

      {loading && (
        <div className="text-center">
          <i className="fa-solid fa-spinner animate-spin text-3xl"></i>
          <p>Loading samples...</p>
        </div>
      )}

      {error && <p className="text-red-500 text-center">{error}</p>}

      {!loading && todaySamples.length === 0 && <p className="text-center text-gray-500">No samples available for today.</p>}

      {todaySamples.length > 0 && (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-300">
            <thead>
              <tr className="bg-gray-200 text-gray-600 uppercase text-sm leading-normal">
                <th className="py-3 px-6 text-left">Nama Bayi</th>
                <th className="py-3 px-6 text-left">MRN</th>
                <th className="py-3 px-6 text-left">Tanggal Lahir</th>
                <th className="py-3 px-6 text-left">Nama Orang Tua</th>
                <th className="py-3 px-6 text-left">Asal Faskes</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 text-sm font-light">
              {todaySamples.map((sample) => (
                <tr key={sample._id} className="border-b border-gray-200 hover:bg-gray-100">
                  <td className="py-3 px-6">{sample.namaBayi}</td>
                  <td className="py-3 px-6">{sample.mrn}</td>
                  <td className="py-3 px-6">{sample.tanggalLahir}</td>
                  <td className="py-3 px-6">{sample.namaOrangTua}</td>
                  <td className="py-3 px-6">{sample.asalFaskes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default DashboardKonsulen;