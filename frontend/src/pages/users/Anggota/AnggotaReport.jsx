import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom"; // Import Link for navigation
import { getAnggotaReport } from "../../../controllers/samplesController";
import * as XLSX from "xlsx";
import axios from "axios";
import SuccessModal from "@/pages/Components/SuccessModal";
import ErrorModal from "@/pages/Components/ErrorModal";

const AnggotaReport = () => {
  const today = new Date().toISOString().split("T")[0];
  const [navOpen, setNavOpen] = useState(false);
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFilter = async (e) => {
    e.preventDefault();

    if (!startDate || !endDate) {
      setError("Please select both start and end dates");
      return;
    }
    if (new Date(startDate) > new Date(endDate)) {
      setError("Start date must be before end date");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await getAnggotaReport(startDate, endDate);
      if (response.success) {
        setReportData(response.data);
        if (response.data.length === 0) {
          setError("Tidak Ada Data Yang Ditemukan Pada Rentang Ini");
          setShowError(true);
          setShowError("Tidak Ada Data Yang Ditemukan Pada Rentang Ini");
        }
      } else {
        console.error("Error:", error);
        setError("Frontend Report.jsx 35 : Failed to fetch report data");
      }
    } catch (error) {
      console.error("Error:", error);
      setError(
        error.response?.data?.message || "Report 37 :Error fetching data"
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

  useEffect(() => {
    handleFilter(new Event("submit"));
  }, []);

  const handleExport = () => {
    if (reportData.length === 0) {
      setError("No data to export");
      return;
    }

    // Format data for export
    const exportData = reportData.map((row) => ({
      "No Anggota": row.noAnggota,
      "NIP Anggota": row.nip,
      "Nama Anggota": row.namaAnggota,
      "Tanggal Lahir": new Date(row.tanggalLahir).toLocaleDateString(),
      Umur: row.umur,
      Departemen: row.dept,
      noHp: row.noHp,
      Informasi: row.informasi,
      Kehadiran: row.kehadiran,
      "Lokasi TPS": row.lokasi,
    }));

    // Create worksheet
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Report");

    // Generate file name with date range
    const fileName = `Anggota_Report${startDate}_to_${endDate}.xlsx`;

    // Save file
    XLSX.writeFile(wb, fileName);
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
                to="/dashboard"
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
                      d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z"
                    />
                  </svg>
                  Absensi
                </span>
              </Link>
            </div>
            {/* Footer */}
            <div className="p-4 text-sm border-t border-gray-700 opacity-70 black-nowrap overflow-hidden">
              <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                © 2025 Koperasi RSCM
              </span>
            </div>
          </div>
        </div>

        {/* Background watermark */}
        <div className="absolute inset-0 z-0 opacity-20 bg-[url('/LogoKoperasi.png')] bg-contain bg-center bg-no-repeat scale-75 pointer-events-none"></div>

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8">
          <h1 className="text-3xl font-bold mb-6 text-gray-800">
            LAPORAN ABSENSI TPS
          </h1>

          <p className="mb-2 font-medium text-gray-600">Tanggal Pemilihan:</p>

          {/* Filter Form */}
          <form
            onSubmit={handleFilter}
            className="flex flex-wrap items-center gap-4 mb-6"
          >
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="border rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <span>to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="border rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
            >
              Filter
            </button>
            <button
              type="button"
              onClick={handleExport}
              disabled={reportData.length === 0}
              className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              Export to Excel
            </button>
          </form>

          {/* Error */}
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}
          <ErrorModal
            show={showError}
            onClose={() => setShowError(false)}
            message={errorMsg}
          />
          <SuccessModal
            show={showSuccess}
            onClose={() => setShowSuccess(false)}
            message={successMsg}
          />
          {/* Loading / Data */}
          {loading ? (
            <div className="text-center py-6 text-lg font-medium text-gray-600">
              Loading...
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg shadow">
              <table className="min-w-full border-collapse bg-white">
                <thead>
                  <tr className="bg-gray-100 text-gray-700 uppercase text-sm">
                    <th className="border px-4 py-2 text-left">NO ANGGOTA</th>
                    <th className="border px-4 py-2 text-left">NIP</th>
                    <th className="border px-4 py-2 text-left">NAMA ANGGOTA</th>
                    <th className="border px-4 py-2 text-left">
                      TANGGAL LAHIR
                    </th>
                    <th className="border px-4 py-2 text-left">UMUR</th>
                    <th className="border px-4 py-2 text-left">DEPARTEMEN</th>
                    <th className="border px-4 py-2 text left">NO HP</th>
                    <th className="border px-4 py-2 text-left">KEHADIRAN</th>
                    <th className="border px-4 py-2 text-left">INFORMASI</th>
                    <th className="border px-4 py-2 text-left">LOKASI TPS</th>
                  </tr>
                </thead>
                <tbody className="text-sm md:text-base">
                  {reportData.map((row, index) => (
                    <tr
                      key={index}
                      className={`${
                        index % 2 === 0 ? "bg-gray-50" : "bg-white"
                      } hover:bg-blue-50`}
                    >
                      <td className="border px-4 py-2 whitespace-nowrap">
                        {row.noAnggota}
                      </td>
                      <td className="border px-4 py-2 whitespace-nowrap">
                        {row.nip}
                      </td>
                      <td className="border px-4 py-2 max-w-[200px] break-words">
                        {row.namaAnggota}
                      </td>
                      <td className="border px-4 py-2 whitespace-nowrap">
                        {new Date(row.tanggalLahir).toLocaleDateString()}
                      </td>
                      <td className="border px-4 py-2">{row.umur}</td>
                      <td className="border px-4 py-2 max-w-[150px] break-words">
                        {row.dept}
                      </td>
                      <td className="border px-4 py-2 max-w-[150px] break-words">
                        {row.noHp}
                      </td>
                      <td className="border px-4 py-2">{row.kehadiran}</td>
                      <td className="border px-4 py-2 max-w-[250px] break-words">
                        {row.informasi}
                      </td>
                      <td className="border px-4 py-2 max-w-[250px] break-words">
                        {row.lokasi}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </section>
    </section>
  );
};

export default AnggotaReport;
