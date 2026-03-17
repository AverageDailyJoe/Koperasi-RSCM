import React, { useState, useEffect, useContext, useRef } from "react";
import { getFacilitySamples } from "../../controllers/samplesController";
import { UserContext } from "../../contexts/UserContext";
import PrintResultCard from "./PrintResultCard";
import { Link } from "react-router-dom";
import * as XLSX from "xlsx";
import { useReactToPrint } from "react-to-print";
import ReactDOM from "react-dom";
import { kirimSamples } from "../../controllers/samplesController";
import usePrintHandler from "../../controllers/printHandler";
import "../../assets/print-styles.css";

const ListSamFask = () => {
  const [samples, setSamples] = useState([]);
  const [filteredSamples, setFilteredSamples] = useState([]);
  const [loading, setLoading] = useState(null);
  const [error, setError] = useState("");
  const { user } = useContext(UserContext);
  const [expandedRows, setExpandedRows] = useState([]);
  const [navOpen, setNavOpen] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [printData, setPrintData] = useState(null);
  const printRef = useRef();
  const [isPrinting, setIsPrinting] = useState(false);
  const [sendingSamples, setSendingSamples] = useState({});

  const triggerPrint = (sample) => {
    setPrintData(sample);
  };

  const openNav = () => setNavOpen(true);
  const closeNav = () => setNavOpen(false);

  useEffect(() => {
    const fetchSamples = async () => {
      try {
        console.log("[COMPONENT] Starting fetch...");
        setLoading(true);
        setError("");

        if (!user?.faskes) {
          console.warn("[COMPONENT] Tidak terhubung dengan fasilitas manapun");
          throw new Error("Akun anda tidak terhubung dengan fasilitas manapun.");
        }

        console.log("[COMPONENT] Fetching with:", {
          faskes: user.faskes,
          startDate,
          endDate,
        });

        const response = await getFacilitySamples(
          user.faskes,
          startDate,
          endDate
        );

        console.log("[COMPONENT] Received response:", {
          success: response.success,
          count: response.count,
          firstItem: response.data[0],
        });

        if (response.success) {
          setSamples(response.data);
          setFilteredSamples(response.data);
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
  }, [user?.faskes, startDate, endDate]);

  const handleSend = async (sample, e) => {
    e.stopPropagation(); // Prevent row expansion
    if (!sample || sample.sentBy) return;

    try {
      setSendingSamples((prev) => ({ ...prev, [sample.mrn]: true }));

      const result = await kirimSamples({
        mrn: sample.mrn,
        sentBy: user.faskes,
      });

      if (!result.success)
        throw new Error(result.message || "Gagal mengirim sampel");

      setSamples((prevSamples) =>
        prevSamples.map((s) =>
          s.mrn === sample.mrn ? { ...s, sentBy: user.faskes } : s
        )
      );
      setFilteredSamples((prevSamples) =>
        prevSamples.map((s) =>
          s.mrn === sample.mrn ? { ...s, sentBy: user.faskes } : s
        )
      );
    } catch (err) {
      console.error("Send sample error:", err);
      setError(err.message || "Gagal mengirim sampel.");
    } finally {
      setSendingSamples((prev) => {
        const newState = { ...prev };
        delete newState[sample.mrn];
        return newState;
      });
    }
  };

  const handleExport = () => {
    if (filteredSamples.length === 0) {
      setError("Tidak ada data untuk diekspor.");
      return;
    }

    const exportData = filteredSamples.map((row) => ({
      MRN: row.mrn,
      "Nama Bayi": row.namaBayi,
      "Jenis Kelamin": row.jenisKelamin,
      "Tanggal Lahir": new Date(row.tanggalLahir).toLocaleDateString(),
      "Tanggal Pemeriksaan": new Date(
        row.tanggalPemeriksaan
      ).toLocaleDateString(),
      "Hasil Pemeriksaan (mIU/L)": row.hasilPemeriksaan,
      Status: row.status || "Pending",
      "Sample di Approve oleh": row.approvedBy || "-",
      "Sample di Tolak oleh": row.rejectedBy || "-",
      "Diotorasi oleh": row.authorizedBy || "-",
      Faskes: row.sentBy || user.faskes,
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Report");

    const fileName = `Laporan_${user.faskes}_${startDate}_to_${endDate}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  const toggleRow = (mrn) => {
    setExpandedRows((prev) =>
      prev.includes(mrn) ? prev.filter((id) => id !== mrn) : [...prev, mrn]
    );
  };

  const getStatusBadge = (sample) => {
    if (sample.approvedBy) {
      return (
        <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-sm font-medium">
          ✓ Disetujui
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
    if (sample.sentBy) {
      return (
        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm font-medium">
          📤 Dikirim
        </span>
      );
    }
    if (sample.authorizedBy) {
      return (
        <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-sm font-medium">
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

  // Print functionality
  const handlePrint = useReactToPrint({
    content: () => printRef.current,
    documentTitle: `Hasil_Pemeriksaan_${printData?.mrn || ""}`,
    pageStyle: `
      @page { size: A4; margin: 10mm; }
      @media print {
        body { -webkit-print-color-adjust: exact; }
      }
    `,
    onAfterPrint: () => setPrintData(null),
  });

  useEffect(() => {
    if (printData && printRef.current && !isPrinting) {
      setIsPrinting(true);

      const handleActualPrint = () => {
        const printWindow = window.open("", "_blank");
        printWindow.document.write(`
          <html>
            <head>
              <title>Hasil Pemeriksaan ${printData.mrn}</title>
              <style>
                body { font-family: Arial, sans-serif; padding: 20px; }
              </style>
            </head>
            <body>
              <div id="print-root"></div>
            </body>
          </html>
        `);

        const printRoot = printWindow.document.getElementById("print-root");
        ReactDOM.render(<PrintResultCard sample={printData} />, printRoot);

        setTimeout(() => {
          printWindow.print();
          printWindow.close();
          setIsPrinting(false);
          setPrintData(null);
        }, 500);
      };

      handleActualPrint();
    }
  }, [printData, isPrinting]);

  // Loading state for user setup
  if (!user?.faskes) {
    const timer = setTimeout(() => {
      if (attempt < 3) {
        window.location.reload();
        setAttempt((prev) => prev + 1);
      }
    }, 1000);

    return (
      <div className="p-6">
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold mb-4">Loading...</h2>
          <p>Mohon tunggu</p>
          {attempt >= 3 && (
            <p className="text-red-500 mt-2">
              Gagal load data, mohon coba lagi.
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Hidden print component */}
      {printData && (
        <div className="print-container" style={{ display: 'none' }}>
          <PrintResultCard ref={printRef} sample={printData} />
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
              to="/send-samples"
              className="block py-2 px-3 hover:bg-gray-100 rounded"
            >
              Send Sample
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

      <div className="bg-white rounded-lg shadow-md p-6">
        <div
          className={`transition-all duration-300 ${
            navOpen ? "ml-64" : "ml-0"
          }`}
        >
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <h1 className="text-2xl font-bold">List Sample</h1>
            <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-lg font-medium">
              📍 Faskes: {user.faskes}
            </div>
          </div>

          {/* Filter Section */}
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <h2 className="text-lg font-semibold mb-3">
              🔍 Cari berdasarkan tanggal pemeriksaan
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
                  onClick={handleExport}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md transition-colors font-medium"
                  disabled={filteredSamples.length === 0}
                >
                  📊 Export Excel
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
                <div className="col-span-3">MRN</div>
                <div className="col-span-3">Nama Bayi</div>
                <div className="col-span-2">Tanggal Periksa</div>
                <div className="col-span-2">Hasil (mIU/L)</div>
                <div className="col-span-2">Status</div>
              </div>

              {/* Data Rows */}
              {filteredSamples.length === 0 && samples.length > 0 ? (
                <div className="text-center py-12">
                  <div className="text-gray-400 text-6xl mb-4">📅</div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Tidak ada data untuk rentang tanggal ini
                  </h3>
                  <p className="text-gray-600">
                    {startDate && endDate
                      ? "Silahkan ubah rentang tanggal pencarian"
                      : "Silahkan pilih rentang tanggal untuk melihat data"}
                  </p>
                </div>
              ) : filteredSamples.length === 0 && samples.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-gray-400 text-6xl mb-4">🔬</div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Belum ada sampel terdaftar
                  </h3>
                  <p className="text-gray-600">
                    Mulai dengan mendaftarkan sampel baru
                  </p>
                </div>
              ) : (
                filteredSamples.map((sample) => (
                  <div
                    key={sample.mrn}
                    className="border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                  >
                    {/* Main Row - Clickable */}
                    <div
                      className="cursor-pointer hover:bg-gray-50 transition-colors"
                      onClick={() => toggleRow(sample.mrn)}
                    >
                      {/* Mobile Layout */}
                      <div className="md:hidden p-4 space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="font-semibold text-lg text-gray-800">{sample.mrn}</div>
                            <div className="text-gray-600">{sample.namaBayi}</div>
                            <div className="text-sm text-gray-500">
                              {new Date(sample.tanggalPemeriksaan).toLocaleDateString('id-ID')}
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {getStatusBadge(sample)}
                            <span className="text-gray-400">
                              {expandedRows.includes(sample.mrn) ? "▲" : "▼"}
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
                        <div className="col-span-3 font-medium text-gray-800">{sample.mrn}</div>
                        <div className="col-span-3 text-gray-700">{sample.namaBayi}</div>
                        <div className="col-span-2 text-gray-600">
                          {new Date(sample.tanggalPemeriksaan).toLocaleDateString('id-ID')}
                        </div>
                        <div className="col-span-2 text-gray-700">
                          {sample.hasilPemeriksaan ? `${sample.hasilPemeriksaan} mIU/L` : "-"}
                        </div>
                        <div className="col-span-2 flex justify-between items-center">
                          {getStatusBadge(sample)}
                          <span className="text-gray-400 ml-2">
                            {expandedRows.includes(sample.mrn) ? "▲" : "▼"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Expanded Details */}
                    {expandedRows.includes(sample.mrn) && (
                      <div className="border-t bg-gray-50 p-4 animate-fadeIn">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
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
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Diotorisasi Oleh</p>
                            <p className="text-gray-800">{sample.authorizedBy || "-"}</p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Update Terakhir</p>
                            <p className="text-gray-800">{new Date(sample.updatedAt).toLocaleString('id-ID')}</p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Jadwal</p>
                            <p className="text-gray-800">{formatDateTime(sample.scheduledAt)}</p>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200">
                          {/* Send Button */}
                          <button
                            onClick={(e) => handleSend(sample, e)}
                            disabled={sample.sentBy || sendingSamples[sample.mrn]}
                            className={`px-4 py-2 rounded-md font-medium transition-colors ${
                              sample.sentBy || sendingSamples[sample.mrn]
                                ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                                : "bg-blue-600 hover:bg-blue-700 text-white"
                            }`}
                          >
                            {sendingSamples[sample.mrn]
                              ? "⏳ Mengirim..."
                              : sample.sentBy
                              ? "✓ Sudah dikirim"
                              : "📤 Kirim Sampel"}
                          </button>

                          {/* Print Button */}
                          {sample.hasilPemeriksaan && sample.authorizedBy && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                triggerPrint(sample);
                              }}
                              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md font-medium transition-colors"
                              disabled={isPrinting}
                            >
                              {isPrinting ? "⏳ Menyiapkan..." : "🖨️ Cetak Hasil"}
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
      `}</style>
    </div>
  );
};

export default ListSamFask;