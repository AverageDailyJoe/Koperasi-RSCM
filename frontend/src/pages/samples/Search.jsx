import React, { useState, useContext } from "react";
import { SampleContext } from "../../contexts/SampleContext";
import { Link } from "react-router-dom";
import {
  addSamplesResult,
  searchSampleByExmrn,
} from "../../controllers/samplesController";

const Search = () => {
  const { samples } = useContext(SampleContext);
  const [searchExmrn, setSearchExmrn] = useState("");
  const [hasilPemeriksaan, setHasilPemeriksaan] = useState("");

  const [selectedSample, setSelectedSample] = useState(null);
  const [navOpen, setNavOpen] = useState(false);
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);

  const handleSearch = async () => {
    try {
      if (!searchExmrn) {
        alert("Please enter EXMRN");
        return;
      }

      const foundSample = await searchSampleByExmrn(searchExmrn);
      setSelectedSample(foundSample);

      // Jika hasil pemeriksaan sudah ada, set hasilnya
      if (foundSample.hasilPemeriksaan) {
        setHasilPemeriksaan(foundSample.hasilPemeriksaan);
      }
    } catch (error) {
      alert(error.message || "Error searching sample");
      setSelectedSample(null);
    }
  };

  const handleResultSubmit = async () => {
    try {
      await addSamplesResult({
        id: selectedSample._id,
        result: hasilPemeriksaan,
      });

      alert("Success!");
      setHasilPemeriksaan("");
      setSearchExmrn("");
      setSelectedSample(null);
      setIsConfirmationOpen(false);
    } catch (error) {
      alert(error.message || "Submission failed");
    }
  };

  const openNav = () => {
    setNavOpen(true);
  };

  const closeNav = () => {
    setNavOpen(false);
  };

  return (
    <section className="card p-6 bg-white shadow-md rounded-lg">
      <section
        className={`min-h-screen bg-gray-50 transition-all duration-300 ${
          navOpen ? "pl-64" : "pl-0"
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
                to="/administrasi-dashboard"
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
                      d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
                    />
                  </svg>
                  Dashboard
                </span>
              </Link>
              <Link
                to="/approve-samples"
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
                  Terima Sample
                </span>
              </Link>
            </div>
          </div>
        </div>

        
          <div className="result-page p-12 bg-white shadow-md rounded-lg w-full justify-center">
            <h1 className="text-2xl font-bold mb-4">Cari Sample</h1>

            {/* Search Section */}
            <label className="block mb-2">Cari Sampel berdasarkan EXMRN:</label>
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                className="border p-1 rounded w-2/3"
                placeholder="Masukkan EXMRN"
                value={searchExmrn}
                onChange={(e) => setSearchExmrn(e.target.value)}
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
                <h2 className="text-lg font-semibold mb-2">Detail Sampel</h2>
                <p>
                  <strong>EXMRN:</strong> {selectedSample.exmrn}
                </p>
                <p>
                  <strong>Nama Pasien:</strong> {selectedSample.namaBayi}
                </p>
                <p>
                  <strong>Tanggal Pemeriksaan:</strong>{" "}
                  {new Date(selectedSample.tanggalPemeriksaan).toLocaleDateString()}
                </p>
                <p>
                  <strong>Faskes:</strong> {selectedSample.sentBy}
                </p>
              </div>
            )}
          </div>
        
      </section>
    </section>
  );
};

export default Search;
