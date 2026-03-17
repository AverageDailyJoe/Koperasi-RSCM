import React, { useState, useEffect } from "react";
import { getAllSamples, updateHasilPemeriksaan } from "../../controllers/samplesController";
import { Link } from "react-router-dom";
import * as XLSX from "xlsx";

const Result = () => {
  const [samples, setSamples] = useState([]);
  const [filteredSamples, setFilteredSamples] = useState([]);
  const [loading, setLoading] = useState(null);
  const [error, setError] = useState("");
  const [expandedRows, setExpandedRows] = useState([]);
  const [navOpen, setNavOpen] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [hasilInputs, setHasilInputs] = useState({});
  const [updatingHasil, setUpdatingHasil] = useState({});

  const openNav = () => setNavOpen(true);
  const closeNav = () => setNavOpen(false);

  useEffect(() => {
    const fetchSamples = async () => {
      try {
        console.log("[COMPONENT] Starting fetch...");
        setLoading(true);
        setError("");

        console.log("[COMPONENT] Fetching with:", {
          startDate,
          endDate,
        });

        const response = await getAllSamples(startDate, endDate);

        console.log("[COMPONENT] Received response:", {
          success: response.success,
          count: response.count,
          firstItem: response.data[0],
        });

        if (response.success) {
          setSamples(response.data);
          setFilteredSamples(response.data);
          
          // Initialize hasil inputs with existing values
          const initialHasil = {};
          response.data.forEach(sample => {
            initialHasil[sample.exmrn] = sample.hasilPemeriksaan || "";
          });
          setHasilInputs(initialHasil);
        } else {
          throw new Error(response.message || "Failed to fetch samples");
        }
      } catch (err) {
        console.error("[COMPONENT] Fetch error:", {
          error: err,
          stack: err.stack,
        });
        setError(
          err.response?.data?.error || err.message || "Error loading samples"
        );
      } finally {
        console.log("[COMPONENT] Fetch completed");
        setLoading(false);
      }
    };

    fetchSamples();
  }, [startDate, endDate]);
  
  const handleUpdateHasil = async (exmrn) => {
    const hasilValue = hasilInputs[exmrn];
    
    if (!hasilValue || hasilValue.trim() === "") {
      setError("Hasil pemeriksaan tidak boleh kosong");
      return;
    }

    // Find the sample to get more info for confirmation
    const currentSample = filteredSamples.find(sample => sample.exmrn === exmrn);
    const currentHasil = currentSample?.hasilPemeriksaan;

    // Confirmation dialog
    const confirmMessage = currentHasil 
      ? `Konfirmasi Update Hasil Pemeriksaan:\n\nMRN: ${exmrn}\nNama: ${currentSample?.namaBayi}\n\nHasil lama: ${currentHasil} mIU/L\nHasil baru: ${hasilValue.trim()} mIU/L\n\nApakah Anda yakin ingin mengupdate hasil pemeriksaan ini?`
      : `Konfirmasi Simpan Hasil Pemeriksaan:\n\nMRN: ${exmrn}\nNama: ${currentSample?.namaBayi}\nHasil: ${hasilValue.trim()} mIU/L\n\nApakah Anda yakin ingin menyimpan hasil pemeriksaan ini?`;

    const isConfirmed = window.confirm(confirmMessage);
    
    if (!isConfirmed) {
      return; // User cancelled
    }

    try {
      setUpdatingHasil(prev => ({ ...prev, [exmrn]: true }));
      setError("");

      const response = await updateHasilPemeriksaan(exmrn, hasilValue.trim());

      if (response.success) {
        // Update local state
        setSamples(prevSamples =>
          prevSamples.map(sample =>
            sample.exmrn === exmrn 
              ? { ...sample, hasilPemeriksaan: hasilValue.trim(),
                status: "Menunggu otorisasi hasil." 
              }
              : sample
          )
        );
        setFilteredSamples(prevSamples =>
          prevSamples.map(sample =>
            sample.exmrn === exmrn 
              ? { ...sample, hasilPemeriksaan: hasilValue.trim(),
                status: "Menunggu otorisasi hasil."
              }
              : sample
          )
        );
        
        // Show success message briefly
        const successMsg = "Hasil pemeriksaan berhasil disimpan";
        setError(""); // Clear any existing errors
        
        // Show success alert
        alert(`✅ ${successMsg}\n\exmrn: ${exmrn}\nHasil: ${hasilValue.trim()} mIU/L`);
        
        console.log(successMsg);
      } else {
        throw new Error(response.message || "Gagal mengupdate hasil pemeriksaan");
      }
    } catch (err) {
      console.error("Update hasil error:", err);
      setError(err.message || "Gagal mengupdate hasil pemeriksaan");
    } finally {
      setUpdatingHasil(prev => {
        const newState = { ...prev };
        delete newState[exmrn];
        return newState;
      });
    }
  };

  const handleHasilInputChange = (exmrn, value) => {
    setHasilInputs(prev => ({
      ...prev,
      [exmrn]: value
    }));
  };

  const handleExport = () => {
    if (filteredSamples.length === 0) {
      setError("Tidak ada data untuk diekspor.");
      return;
    }

    const exportData = filteredSamples.map((row) => ({
      exmrn: row.exmrn,
      "Nama Bayi": row.namaBayi,
      "Jenis Kelamin": row.jenisKelamin,
      "Tanggal Lahir": new Date(row.tanggalLahir).toLocaleDateString(),
      "Tanggal Pemeriksaan": new Date(
        row.scheduledAt
      ).toLocaleDateString(),
      "Hasil Pemeriksaan (mIU/L)": row.hasilPemeriksaan,
      Status: row.status || "Pending",
      "Sample di Approve oleh": row.approvedBy || "-",
      "Sample di Tolak oleh": row.rejectedBy || "-",
      "Diotorasi oleh": row.authorizedBy || "-",
      Faskes: row.faskes || "-",
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Report");

    const fileName = `Laporan_Samples_${startDate}_to_${endDate}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  const toggleRow = (exmrn) => {
    setExpandedRows((prev) =>
      prev.includes(exmrn) ? prev.filter((id) => id !== exmrn) : [...prev, exmrn]
    );
  };

  const getStatusBadge = (sample) => {

    if (sample.status === "Menunggu otorisasi hasil.") {
      return (
        <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-sm font-medium">
          ⏳ Menunggu otorisasi hasil
        </span>
      );
    }
    if (sample.status === "Sudah di approve") {
      return (
        <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-sm font-medium">
          ✓ Sudah di approve
        </span>
      );
    }
    if (sample.status === "sedang dikerjakan") {
      return (
        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm font-medium">
          🔄 Sedang dikerjakan
        </span>
      );
    }
    if (sample.rejectedBy) {
      return (
        <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-sm font-medium">
          ✗ Ditolak
        </span>
      );
    }
    if (sample.authorizedBy) {
      return (
        <span className="px-2 py-1 bg-green-100 text-gray-800 rounded text-sm font-medium">
          ✓ Hasil Terotorisasi
        </span>
      );
    }
    return (
      <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-sm font-medium">
        ⏳ Pending
      </span>
    );
  };

  const formatDateTime = (dateTime) => {
    if (!dateTime || isNaN(new Date(dateTime))) return "Belum dijadwalkan";
    return new Date(dateTime).toLocaleString('id-ID', {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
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
                to="/analis-dashboard"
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
            </div>
          </div>
        </div>

          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <h1 className="text-2xl font-bold">Samples untuk Dikerjakan</h1>
            <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-lg font-medium">
              📊 Total: {filteredSamples.length} samples
            </div>
          </div>

          {/* Filter Section */}
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <h2 className="text-lg font-semibold mb-3">
              🔍 Filter berdasarkan jadwal Pemeriksaan
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="flex flex-col">
                <label className="text-sm font-medium text-gray-700 mb-1">Dari tanggal:</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="border rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  max={endDate || undefined}
                />
              </div>
              <div className="flex flex-col">
                <label className="text-sm font-medium text-gray-700 mb-1">Ke tanggal:</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="border rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  min={startDate || undefined}
                />
              </div>
              <div className="flex flex-col justify-end">
                <button
                  onClick={() => {
                    setStartDate("");
                    setEndDate("");
                  }}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md transition-colors font-medium"
                >
                  🔄 Reset Filter
                </button>
              </div>
              
            </div>
          </div>

          {/* Alert Messages */}
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
              <span className="block sm:inline">{error}</span>
            </div>
          )}

          {/* Data Table */}
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
              <p className="text-gray-600">Loading samples...</p>
            </div>
          ) : (
            <div className="space-y-2">
              {/* Table Header */}
              <div className="hidden md:grid md:grid-cols-12 bg-gray-100 p-4 rounded-lg font-semibold text-gray-700">
                <div className="col-span-3">EXMRN</div>
                <div className="col-span-3">Nama Bayi</div>
                <div className="col-span-2">Jadwal Pemeriksaan</div>
                <div className="col-span-2">Hasil (mIU/L)</div>
                <div className="col-span-2">Status</div>
              </div>

              {/* Data Rows */}
              {filteredSamples.length === 0 && samples.length > 0 ? (
                <div className="text-center py-12">
                  <div className="text-gray-400 text-6xl mb-4">📅</div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Tidak ada data untuk filter ini
                  </h3>
                  <p className="text-gray-600">
                    Silahkan ubah parameter filter untuk melihat data
                  </p>
                </div>
              ) : filteredSamples.length === 0 && samples.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-gray-400 text-6xl mb-4">🔬</div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Belum ada sampel yang perlu dikerjakan
                  </h3>
                  <p className="text-gray-600">
                    Tidak ada sampel dengan status "Sudah di approve" atau "sedang dikerjakan"
                  </p>
                </div>
              ) : (
                filteredSamples.map((sample) => (
                  <div
                    key={sample.exmrn}
                    className="border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                  >
                    {/* Main Row - Clickable */}
                    <div
                      className="cursor-pointer hover:bg-gray-50 transition-colors"
                      onClick={() => toggleRow(sample.exmrn)}
                    >
                      {/* Mobile Layout */}
                      <div className="md:hidden p-4 space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="font-semibold text-lg text-gray-800">{sample.exmrn}</div>
                            <div className="text-gray-600">{sample.namaBayi}</div>
                            <div className="text-sm text-gray-500">
                              {new Date(sample.scheduledAt).toLocaleDateString('id-ID')}
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {getStatusBadge(sample)}
                            <span className="text-gray-400">
                              {expandedRows.includes(sample.exmrn) ? "▲" : "▼"}
                            </span>
                          </div>
                        </div>
                        <div className="text-sm">
                          <span className="font-medium">Hasil: </span>
                          <span className="text-gray-700">
                            {sample.hasilPemeriksaan ? `${sample.hasilPemeriksaan} mIU/L` : "-"}
                          </span>
                        </div>
                      </div>

                      {/* Desktop Layout */}
                      <div className="hidden md:grid md:grid-cols-12 p-4 items-center">
                        <div className="col-span-3 font-medium text-gray-800">{sample.exmrn}</div>
                        <div className="col-span-3 text-gray-700">{sample.namaBayi}</div>
                        <div className="col-span-2 text-gray-600">
                          {new Date(sample.scheduledAt).toLocaleDateString('id-ID')}
                        </div>
                        <div className="col-span-2 text-gray-700">
                          {sample.hasilPemeriksaan ? `${sample.hasilPemeriksaan} mIU/L` : "-"}
                        </div>
                        <div className="col-span-2 flex justify-between items-center">
                          {getStatusBadge(sample)}
                          <span className="text-gray-400 ml-2">
                            {expandedRows.includes(sample.exmrn) ? "▲" : "▼"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Expanded Details */}
                    {expandedRows.includes(sample.exmrn) && (
                      <div className="border-t bg-gray-50 p-4 animate-fadeIn">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                          <div className="space-y-1">
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Tanggal Lahir</p>
                            <p className="text-gray-800">{new Date(sample.tanggalLahir).toLocaleDateString('id-ID')}</p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Jenis Kelamin</p>
                            <p className="text-gray-800">{sample.jenisKelamin}</p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Status Detail</p>
                            <p className="text-gray-800">{sample.status || "Pending"}</p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Faskes</p>
                            <p className="text-gray-800">{sample.faskes || "-"}</p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Diotorisasi Oleh</p>
                            <p className="text-gray-800">{sample.authorizedBy || "-"}</p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Approved By</p>
                            <p className="text-gray-800">{sample.approvedBy || "-"}</p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Rejected By</p>
                            <p className="text-gray-800">{sample.rejectedBy || "-"}</p>
                          </div>
                        </div>

                        {/* Input Hasil Pemeriksaan Section */}
                        <div className="border-t border-gray-200 pt-4">
                          <div className="bg-white p-4 rounded-lg border border-gray-200">
                            <h4 className="text-lg font-semibold text-gray-800 mb-3">
                              🧪 Input Hasil Pemeriksaan
                            </h4>
                            <div className="flex flex-col sm:flex-row gap-3">
                              <div className="flex-1">
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Hasil Pemeriksaan (mIU/L)
                                </label>
                                <input
                                  type="number"
                                  step="0.01"
                                  value={hasilInputs[sample.exmrn] || ""}
                                  onChange={(e) => handleHasilInputChange(sample.exmrn, e.target.value)}
                                  placeholder="Masukkan hasil pemeriksaan..."
                                  className="w-full border rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                  disabled={updatingHasil[sample.exmrn]}
                                />
                              </div>
                              <div className="flex items-end">
                                <button
                                  onClick={() => handleUpdateHasil(sample.exmrn)}
                                  disabled={updatingHasil[sample.exmrn] || !hasilInputs[sample.exmrn]?.trim()}
                                  className={`px-4 py-2 rounded-md font-medium transition-colors ${
                                    updatingHasil[sample.exmrn] || !hasilInputs[sample.exmrn]?.trim()
                                      ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                                      : "bg-blue-600 hover:bg-blue-700 text-white"
                                  }`}
                                >
                                  {updatingHasil[sample.exmrn]
                                    ? "⏳ Menyimpan..."
                                    : "💾 Simpan Hasil"}
                                </button>
                              </div>
                            </div>
                            {sample.hasilPemeriksaan && (
                              <div className="mt-2 text-sm text-gray-600">
                                <span className="font-medium">Hasil saat ini: </span>
                                <span className="text-blue-600 font-medium">
                                  {sample.hasilPemeriksaan} mIU/L
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
      `}</style>
    </section>
    </section>
  );
};

export default Result;