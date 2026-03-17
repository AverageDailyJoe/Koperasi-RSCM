import React, { useState, useContext } from "react";
import { SampleContext } from "../../contexts/SampleContext";
import { Link } from "react-router-dom";
import {
  addSamplesResult,
  searchSampleByExmrn,
  searchSampleByMrn,
} from "../../controllers/samplesController";

const SearchSa = () => {
  const { samples } = useContext(SampleContext);
  const [searchExmrn, setSearchExmrn] = useState("");
  const [searchMrn, setsearchMrn] = useState("");
  const [hasilPemeriksaan, setHasilPemeriksaan] = useState("");

  const [selectedSample, setSelectedSample] = useState(null);
  const [navOpen, setNavOpen] = useState(false);
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);

  const handleSearchMRN = async () => {
    try {
      if (!searchMrn) {
        alert("Please enter MRN");
        return;
      }

      const foundSample = await searchSampleByMrn(searchMrn);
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

  const handleSearchEXMRN = async () => {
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
    <section className="flex justify-center px-4 md:px-8">
      <div className="w-full justifiy-center max-w-3xl">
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
                to="/sa-dashboard"
                className="block py-2 px-3 hover:bg-gray-100 rounded"
              >
                Dashboard
              </Link>
              <Link
                to="/register"
                className="block py-2 px-3 hover:bg-gray-100 rounded"
              >
                Register User
              </Link>
              <Link
                to="/edit-user"
                className="block py-2 px-3 hover:bg-gray-100 rounded"
              >
                Edit User
              </Link>
              <Link
                to="/role"
                className="block py-2 px-3 hover:bg-gray-100 rounded"
              >
                Login As Role
              </Link>
            </div>
          </div>
        </div>

        <div className="result-page p-4 bg-white shadow-md rounded-lg w-full max-w-5xl">

          <h1 className="text-2xl font-bold mb-4">Cari Sample</h1>

          {/* Search Section for MRN */}
          <label className="block mb-2">Cari Sampel berdasarkan MRN:</label>
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              className="border p-1 rounded w-2/3"
              placeholder="Masukkan MRN"
              value={searchMrn}
              onChange={(e) => setsearchMrn(e.target.value)}
            />
            <button
              className="bg-blue-500 text-white p-1 rounded hover:bg-blue-600"
              onClick={handleSearchMRN}
            >
              Cari
            </button>
          </div>

          <h2 className="text-lg font-semibold mb-2">Atau</h2>

          {/* Search Section for EXMRN*/}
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
              onClick={handleSearchEXMRN}
            >
              Cari
            </button>
          </div>

          {/* Sample Details */}
          {selectedSample && (
            <div className="border p-3 rounded mb-4 text-left">
              <h2 className="text-lg font-semibold mb-2">Detail Sampel</h2>
              <p>
                <strong>MRN:</strong> {selectedSample.mrn}
              </p>
              <p>
                <strong>EXMRN:</strong> {selectedSample.exmrn}
              </p>
              <p>
                <strong>Nama Pasien:</strong> {selectedSample.namaBayi}
              </p>
              <p>
                <strong>Tanggal Lahir:</strong>{" "}
                {new Date(selectedSample.tanggalLahir).toLocaleDateString()}
              </p>
              <p>
                <strong>Faskes:</strong> {selectedSample.sentBy}
              </p>
              <p>
                <strong>Hasil Pemeriksaan:</strong>{" "}
                {selectedSample.hasilPemeriksaan || "Belum ada hasil"}
              </p>
            </div>
          )}
        </div>
        
      </div>
    </section>
  );
};

export default SearchSa;
