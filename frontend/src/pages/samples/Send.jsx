// THIS FILE IS DEPRECATED. Sending logic is now handled in ListSamFask.jsx.
// export default Send;
import React, { useState, useContext, useEffect } from "react";
import { SampleContext } from "../../contexts/SampleContext";
import { Link } from "react-router-dom";
import {
  searchSampleByMrn,
  kirimSamples,
} from "../../controllers/samplesController";
import { UserContext } from "../../contexts/UserContext";

const Send = () => {
  const { setSamples } = useContext(SampleContext);
  const [searchMrn, setSearchMrn] = useState("");
  const [selectedSample, setSelectedSample] = useState(null);
  const [navOpen, setNavOpen] = useState(false);
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
  const { user } = useContext(UserContext);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedHour, setSelectedHour] = useState("");

  const userFaskes = user?.faskes;

  const handleSearch = async () => {
    try {
      if (!searchMrn) {
        alert("Please enter MRN");
        return;
      }

      const foundSample = await searchSampleByMrn(searchMrn);
      setSelectedSample(foundSample);

      // Jika hasil pemeriksaan sudah ada, set hasilnya
    } catch (error) {
      alert(error.message || "Error searching sample");
      setSelectedSample(null);
    }
  };

  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError("");
        setSuccess("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);
  
  const handleSend = async () => {
    if (!selectedSample) return setError("Please select a sample first");
    if (!userFaskes)
      return setError(
        "User authentication failed. Please try logging in again."
      );
    if (!selectedHour) return setError("Please select an hour for scheduling");

    setLoading(true);
    setError("");
    setSuccess("");
    setIsConfirmationOpen(false);

    try {
      const response = await kirimSamples({
        mrn: selectedSample.mrn,
        sentBy: userFaskes,
        hour: selectedHour,
      });
      if (response.success) {
        setSuccess(`Sample ${selectedSample.mrn} successfuly scheduled`);
      }
    } catch (err) {
      console.error("Sending error:", err);
      setError(
        err.message ||
          "An error occurred while sending the sample. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const openNav = () => {
    setNavOpen(true);
  };

  const closeNav = () => {
    setNavOpen(false);
  };

  const openConfirmationDialog = () => {
    setIsConfirmationOpen(true);
  };
  
  const hourOptions = [
    "07:00", "08:00", "09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"
  ];

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      {/* Toast Notifications */}
      {error && (
        <div className="fixed top-4 right-4 z-50">
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded shadow-lg max-w-xs md:max-w-md">
            <div className="flex justify-between items-start">
              <div className="flex items-center">
                <svg
                  className="h-6 w-6 text-red-500 mr-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span className="font-semibold">Error</span>
              </div>
              <button
                onClick={() => setError("")}
                className="text-red-700 hover:text-red-900"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <p className="mt-1 text-sm">{error}</p>
          </div>
        </div>
      )}

      {success && (
        <div className="fixed top-4 right-4 z-50">
          <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded shadow-lg max-w-xs md:max-w-md">
            <div className="flex justify-between items-start">
              <div className="flex items-center">
                <svg
                  className="h-6 w-6 text-green-500 mr-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                <span className="font-semibold">Success</span>
              </div>
              <button
                onClick={() => setSuccess("")}
                className="text-green-700 hover:text-green-900"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <p className="mt-1 text-sm">{success}</p>
          </div>
        </div>
      )}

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
              to="/faskes-dashboard"
              className="block py-2 px-3 hover:bg-gray-100 rounded"
            >
              Dashboard
            </Link>
            <Link
              to="/register-samples"
              className="block py-2 px-3 hover:bg-gray-100 rounded"
            >
              Register Samples
            </Link>
            <Link
              to="/my-sample"
              className="block py-2 px-3 hover:bg-gray-100 rounded"
            >
              List Sample
            </Link>
            <Link
              to="/faskes-result"
              className="block py-2 px-3 hover:bg-gray-100 rounded"
            >
              Result Sample
            </Link>
            <Link
              to="/faskes-report"
              className="block py-2 px-3 hover:bg-gray-100 rounded"
            >
              Rekap Laporan
            </Link>
          </div>
        </div>
      </div>

      <div className="result-page p-4 bg-white shadow-md rounded-lg w-full max-w-5xl">
        <h1 className="text-2xl font-bold mb-4">Send Samples</h1>

        {/* Search Section */}
        <label className="block mb-2">Insert Sample MRN:</label>
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            className="border p-1 rounded w-2/3"
            placeholder="Masukkan MRN"
            value={searchMrn}
            onChange={(e) => setSearchMrn(e.target.value)}
          />
          <button
            className="bg-blue-500 text-white p-1 rounded hover:bg-blue-600"
            onClick={handleSearch}
          >
            Cari
          </button>
        </div>

        {/* Sample Details */}
        {selectedSample && (
          <div className="border p-3 rounded mb-4 text-left">
            <h2 className="text-lg font-semibold mb-2">Sample Detail</h2>
            <div className="grid grid-cols-5 gap-2">
              <div className="col-span-2 font-semibold">MRN</div>
              <div className="col-span-3">{selectedSample.mrn}</div>
              <div className="col-span-2 font-semibold">Nama Pasien</div>
              <div className="col-span-3">{selectedSample.namaBayi}</div>
              <div className="col-span-2 font-semibold">Jenis Kelamin</div>
              <div className="col-span-3">{selectedSample.jenisKelamin}</div>
              <div className="col-span-2 font-semibold">Tanggal Lahir</div>
              <div className="col-span-3">
                {new Date(selectedSample.tanggalLahir).toLocaleDateString()}
              </div>
              <div className="col-span-2 font-semibold">Jadwal Pemeriksaan</div>
              <div className="col-span-3">
                {selectedSample.scheduledAt
                  ? new Date(selectedSample.scheduledAt).toLocaleString(
                      "id-ID",
                      {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      }
                    )
                  : "Belum dijadwalkan"}
              </div>
              <div className="col-span-2 font-semibold">Pilih Jam</div>
              <div className="col-span-3">
                <select
                  className="border p-1 rounded"
                  value={selectedHour}
                  onChange={e => setSelectedHour(e.target.value)}
                >
                  <option value="">Pilih Jam</option>
                  {hourOptions.map(h => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
              </div>
            </div>
            <button
              className={`p-1 rounded-md w-full transition duration-200 ${
                selectedSample.sentBy
                  ? "bg-gray-400 cursor-not-allowed text-gray-600"
                  : "bg-blue-500 hover:bg-blue-600 text-white"
              }`}
              onClick={openConfirmationDialog}
              disabled={selectedSample.sentBy || loading}
            >
              {selectedSample.sentBy ? "Sudah dikirim" : "Send Sample"}
            </button>
          </div>
        )}

        {isConfirmationOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <h2 className="text-lg font-semibold mb-4">Konfirmasi</h2>
              <p>Apakah anda yakin ingin mengirim sample ini?</p>
              <div className="flex gap-2 mt-4">
                <button
                  className={`flex items-center justify-center bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 min-w-[80px] ${
                    loading ? "opacity-75 cursor-not-allowed" : ""
                  }`}
                  onClick={handleSend}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <svg
                        className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Processing...
                    </>
                  ) : (
                    "Ya"
                  )}
                </button>
                <button
                  className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                  onClick={() => setIsConfirmationOpen(false)}
                  disabled={loading}
                >
                  Tidak
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Send;
