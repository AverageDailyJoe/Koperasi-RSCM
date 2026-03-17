import React, { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import * as XLSX from "xlsx";
import axios from "axios";
import { getSamplesReport, getFacilitySamples } from "../../controllers/samplesController";
import { UserContext } from "../../contexts/UserContext";

const FaskesResult = () => {
  // State management
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reportData, setReportData] = useState([]);
  const [samples, setSamples] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [navOpen, setNavOpen] = useState(false);

  const { user } = useContext(UserContext);

  // Side nav toggle functions
  const openNav = () => setNavOpen(true);
  const closeNav = () => setNavOpen(false);

  // Fetch samples when component mounts or user.faskes changes
  useEffect(() => {
    const fetchSamples = async () => {
      try {
        setLoading(true);
        setError("");

        if (!user?.faskes) throw new Error("Akun tidak terhubung dengan fasilitas manapun.");

        const response = await getFacilitySamples(
          user.faskes,
          startDate,
          endDate
        );

        if (response.success) {
          setSamples(response.data);
        } else {
          throw new Error(response.message || "Gagal mengambil data sample.");
        }
      } catch (err) {
        console.error("Fetch error:", err);
        setError(err.response?.data?.error || err.message || "Terjadi kesalahan saat memuat data");
      } finally {
        setLoading(false);
      }
    };

    fetchSamples();
  }, [user?.faskes]);

  // Filter report data by date
  const handleFilter = async (e) => {
    e.preventDefault();

    if (!startDate || !endDate) {
      setError("Harap pilih tanggal awal dan akhir.");
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      setError("Tanggal awal harus sebelum tanggal akhir.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await getSamplesReport(startDate, endDate);

      if (response.success) {
        setReportData(response.data);
        if (response.data.length === 0) {
          setError("Tidak ada data pada rentang tanggal yang dipilih.");
        }
      } else {
        throw new Error(response.message || "Gagal memuat laporan.");
      }
    } catch (err) {
      console.error("Error:", err);
      setError(err.message || "Terjadi kesalahan saat mengambil data.");
    } finally {
      setLoading(false);
    }
  };

  // Export report to Excel
  const handleExport = () => {
    if (reportData.length === 0) {
      setError("Tidak ada data untuk diekspor.");
      return;
    }

    const exportData = reportData.map((row) => ({
      MRN: row.mrn,
      "Nama Bayi": row.namaBayi,
      "Jenis Kelamin": row.jenisKelamin,
      "Tanggal Lahir": new Date(row.tanggalLahir).toLocaleDateString(),
      "Tanggal Pemeriksaan": new Date(row.tanggalPemeriksaan).toLocaleDateString(),
      "Hasil Pemeriksaan": row.hasilPemeriksaan,
      "Diotorasi oleh": row.authorizedBy || "Sedang diproses",
      Faskes: row.sentBy || user.faskes,
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Report");

    const fileName = `Laporan_${user.faskes}_${startDate}_to_${endDate}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  // If user doesn't have facility access
  if (!user?.faskes) {
    return (
      <div className="p-6">
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <h2 className="text-xl font-semibold mb-4">Access Restricted</h2>
          <p>Your account is not associated with any facility.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Side navigation */}
      <button onClick={openNav} className="fixed z-50 p-2 top-4 left-4 text-gray-700 hover:text-gray-900">
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <div className={`fixed h-full top-0 left-0 bg-white shadow-lg overflow-x-hidden transition-all duration-300 z-40 ${navOpen ? "w-64" : "w-0"}`}>
        <button onClick={closeNav} className="absolute top-2 right-4 text-gray-500 hover:text-gray-700 text-3xl">&times;</button>
        <div className="p-4 pt-16 space-y-2">
          <Link to="/faskes-dashboard" className="block py-2 px-3 hover:bg-gray-100 rounded">Dashboard</Link>
          <Link to="/register-samples" className="block py-2 px-3 hover:bg-gray-100 rounded">Register Samples</Link>
          <Link to="/send-samples" className="block py-2 px-3 hover:bg-gray-100 rounded">Send Sample</Link>
          <Link to="/faskes-result" className="block py-2 px-3 hover:bg-gray-100 rounded">Result Sample</Link>
          <Link to="/faskes-report" className="block py-2 px-3 hover:bg-gray-100 rounded">Rekap Laporan</Link>
        </div>
      </div>

      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Hasil Pemeriksaan Sample</h1>
        {user?.faskes && (
          <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-md">
            Facility: {user.faskes}
          </div>
        )}
      </div>

      {/* Filter form */}
      <form onSubmit={handleFilter} className="mb-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label>From:</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="border rounded-md p-2" required />
          </div>
          <div className="flex items-center gap-2">
            <label>To:</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="border rounded-md p-2" required />
          </div>
          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700" disabled={loading}>
            {loading ? "Filtering..." : "Filter"}
          </button>
          <button type="button" onClick={handleExport} disabled={reportData.length === 0} className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:bg-gray-400">
            Export to Excel
          </button>
        </div>
      </form>

      {/* Error message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Loading / Table results */}
      {loading ? (
        <div className="text-center py-4">Loading...</div>
      ) : reportData.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="border px-4 py-2 text-left">MRN</th>
                <th className="border px-4 py-2 text-left">Nama Bayi</th>
                <th className="border px-4 py-2 text-left">Jenis Kelamin</th>
                <th className="border px-4 py-2 text-left">Tanggal Pemeriksaan</th>
                <th className="border px-4 py-2 text-left">Hasil Pemeriksaan</th>
                <th className="border px-4 py-2 text-left">Diotorasi oleh</th>
              </tr>
            </thead>
            <tbody>
              {reportData.map((row, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="border px-4 py-2">{row.mrn}</td>
                  <td className="border px-4 py-2">{row.namaBayi}</td>
                  <td className="border px-4 py-2">{row.jenisKelamin}</td>
                  <td className="border px-4 py-2">{new Date(row.tanggalPemeriksaan).toLocaleDateString()}</td>
                  <td className="border px-4 py-2">{row.hasilPemeriksaan}</td>
                  <td className="border px-4 py-2">{row.authorizedBy || "Sedang diproses"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
};

export default FaskesResult;
