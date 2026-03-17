import React, { useState, useContext, useEffect, useCallback } from "react";
import {
  getSamplesReportByHour,
  otorisasiSamples,
} from "../../controllers/samplesController";
import { UserContext } from "../../contexts/UserContext";
import { useNavigate, useLocation, Link } from "react-router-dom";

const Authorize = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sampleData, setSampleData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [expandedRows, setExpandedRows] = useState([]);
  const { user } = useContext(UserContext);
  const [navOpen, setNavOpen] = useState(false);
  const userNama = user?.nama;
  const [startHour, setStartHour] = useState("");
  const [endHour, setEndHour] = useState("");
  const [confirmingExmrn, setConfirmingExmrn] = useState(null); // State untuk EXMRN yang sedang dikonfirmasi

  // Memoized fetchData function to avoid unnecessary re-renders and re-creations
  const fetchData = useCallback(
    async (start, end, startHr = "", endHr = "") => {
      if (!start || !end) return;

      console.log("fetchData called with:", {
        start,
        end,
        startHour: startHr,
        endHour: endHr,
      });

      setLoading(true);
      setError("");
      setSuccess("");

      try {
        const response = await getSamplesReportByHour(
          start,
          end,
          startHr,
          endHr
        );
        console.log("API response:", response);

        if (response.success) {
          setSampleData(response.data);
          setExpandedRows([]); // Collapse all rows after data refresh
          if (response.data.length === 0) {
            setError(
              "Tidak ada data ditemukan untuk rentang tanggal dan jam ini."
            );
          }
        } else {
          // It's better to throw an error object or a specific message
          throw new Error(response.message || "Gagal mengambil data laporan.");
        }
      } catch (err) {
        console.error("Fetch error:", err);
        setError(
          err.response?.data?.message || err.message || "Gagal mengambil data."
        );
      } finally {
        setLoading(false);
      }
    },
    [] // Empty dependency array means this function is created once
  );

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const startDateParam = params.get("startDate");
    const endDateParam = params.get("endDate");
    const startHourParam = params.get("startHour");
    const endHourParam = params.get("endHour");

    if (startDateParam) setStartDate(startDateParam);
    if (endDateParam) setEndDate(endDateParam);
    if (startHourParam) setStartHour(startHourParam);
    if (endHourParam) setEndHour(endHourParam);

    if (startDateParam && endDateParam) {
      fetchData(startDateParam, endDateParam, startHourParam, endHourParam);
    }
  }, [location.search, fetchData]); // Add fetchData to dependency array

  const openNav = () => {
    setNavOpen(true);
  };

  const closeNav = () => {
    setNavOpen(false);
  };

  const handleFilter = (e) => {
    e.preventDefault();
    const start = startDate;
    const end = endDate;

    const params = new URLSearchParams();
    params.set("startDate", start);
    params.set("endDate", end);
    if (startHour) params.set("startHour", startHour);
    if (endHour) params.set("endHour", endHour);

    console.log("Parameters being sent:", {
      startDate: start,
      endDate: end,
      startHour,
      endHour,
    });
    console.log("URL params string:", params.toString());

    navigate(`?${params.toString()}`, { replace: true });

    fetchData(start, end, startHour, endHour);
  };

  const handleAuthorize = async (exmrn) => {
    // Catatan: Tidak perlu `e.stopPropagation()` di sini karena konfirmasi `window.confirm`
    // akan mencegah event bubbling sebelum tombol toggle baris aktif.

    if (!exmrn) {
      setError("EXMRN diperlukan."); // Sesuaikan dengan `exmrn` Anda
      return;
    }
    if (!userNama) {
      setError("User tidak terautentikasi."); // Sesuaikan dengan `userNama` Anda
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await otorisasiSamples({
        exmrn,
        authorizedBy: userNama,
      });

      if (
        response.success &&
        response.message?.includes("berhasil otorisasi")
      ) {
        setSuccess(`Sampel ${exmrn} berhasil diotorisasi.`);
        
        fetchData(startDate, endDate, startHour, endHour); 
      } else {
        throw new Error(response.message || "Gagal melakukan otorisasi.");
      }
    } catch (err) {
      console.error("Authorization error:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Gagal otorisasi hasil pemeriksaan sampel."
      );
    } finally {
      setLoading(false); // Nonaktifkan indikator loading global
      // Hapus pesan sukses/error setelah beberapa saat untuk UX yang lebih baik
      setTimeout(() => {
        setSuccess("");
        setError("");
      }, 3000);
    }
  };

  // Fungsi ini akan dipanggil saat tombol otorisasi diklik
  const initiateAuthorize = (exmrn, e) => {
    if (e) {
      e.stopPropagation(); // Mencegah baris meluas/menyempit
    }
    setConfirmingExmrn(exmrn); // Set EXMRN yang akan dikonfirmasi
  };

  // Fungsi ini akan dipanggil setelah pengguna mengkonfirmasi di pop-up
  const confirmAuthorize = async () => {
    const exmrn = confirmingExmrn; // Ambil EXMRN yang sedang dikonfirmasi
    setConfirmingExmrn(null); // Tutup pop-up konfirmasi

    if (!exmrn) {
      setError("EXMRN tidak ditemukan untuk otorisasi.");
      return;
    }
    if (!userNama) {
      setError("User tidak terautentikasi.");
      return;
    }

    setLoading(true); // Mulai loading
    setError("");
    setSuccess("");

    try {
      const response = await otorisasiSamples({
        exmrn,
        authorizedBy: userNama,
      });

      if (
        response.success &&
        response.message?.includes("berhasil otorisasi")
      ) {
        setSuccess(`Sampel ${exmrn} berhasil diotorisasi.`);
        // Update state `sampleData` secara langsung untuk memperbarui UI
        setSampleData((prevData) =>
          prevData.map((sample) =>
            sample.exmrn === exmrn
              ? { ...sample, authorizedBy: userNama } // Perbarui hanya authorizedBy
              : sample
          )
        );
      } else {
        throw new Error(response.message || "Gagal melakukan otorisasi.");
      }
    } catch (err) {
      console.error("Authorization error:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Gagal otorisasi hasil pemeriksaan sampel."
      );
    } finally {
      setLoading(false); // Selesai loading
      setTimeout(() => {
        setSuccess("");
        setError("");
      }, 3000);
    }
  };

  const toggleRow = (exmrn) => {
    setExpandedRows((prev) =>
      prev.includes(exmrn)
        ? prev.filter((id) => id !== exmrn)
        : [...prev, exmrn]
    );
  };

  const formatDateTime = (dateTime) => {
    if (!dateTime || isNaN(new Date(dateTime))) return "Pending";
    return new Date(dateTime).toLocaleString("id-ID", {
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
                to="/search-sample"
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

        <div className="bg-white rounded-lg shadow-md p-6">
          <h1 className="text-2xl font-bold mb-6">
            Otorisasi Hasil Pemeriksaan Sample
          </h1>

          {/* Filter Form */}
          <form
            onSubmit={handleFilter}
            className="bg-gray-50 p-4 rounded-lg mb-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="flex flex-col">
                <label className="text-sm font-medium text-gray-700 mb-1">
                  Dari Tanggal:
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="border rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>

              <div className="flex flex-col">
                <label className="text-sm font-medium text-gray-700 mb-1">
                  Sampai Tanggal:
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="border rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>

              <div className="flex flex-col">
                <label className="text-sm font-medium text-gray-700 mb-1">
                  Jam Mulai:
                </label>
                <select
                  value={startHour}
                  onChange={(e) => setStartHour(e.target.value)}
                  className="border rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Semua Jam</option>
                  <option value="00:00">07.00</option>
                  <option value="01:00">08.00</option>
                  <option value="02:00">09.00</option>
                  <option value="03:00">10.00</option>
                  <option value="04:00">11.00</option>
                  <option value="06:00">13.00</option>
                  <option value="07:00">14.00</option>
                  <option value="08:00">15.00</option>
                </select>
              </div>

              <div className="flex flex-col">
                <label className="text-sm font-medium text-gray-700 mb-1">
                  Jam Selesai:
                </label>
                <select
                  value={endHour}
                  onChange={(e) => setEndHour(e.target.value)}
                  className="border rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Semua Jam</option>
                  <option value="00:00">07.59</option>
                  <option value="01:00">08.59</option>
                  <option value="02:00">09.59</option>
                  <option value="03:00">10.59</option>
                  <option value="04:00">11.59</option>
                  <option value="06:00">13.59</option>
                  <option value="07:00">14.59</option>
                  <option value="08:00">15.59</option>
                </select>
              </div>
            </div>

            <div className="mt-4">
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-6 py-2 rounded-md transition-colors"
              >
                {loading ? "Loading..." : "Filter"}
              </button>
            </div>
          </form>

          {/* Alert Messages */}
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 mb-4 rounded relative">
              <span className="block sm:inline">{error}</span>
            </div>
          )}
          {success && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 mb-4 rounded relative">
              <span className="block sm:inline">{success}</span>
            </div>
          )}

          {/* Data Table */}
          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600">Memuat data...</p>
            </div>
          ) : (
            <div className="space-y-2">
              {/* Table Header */}
              <div className="hidden md:grid md:grid-cols-12 bg-gray-100 p-4 rounded-lg font-semibold text-gray-700">
                <div className="col-span-3">EXMRN</div>
                <div className="col-span-3">Nama Bayi</div>
                <div className="col-span-3">Waktu Terjadwal</div>
                <div className="col-span-2">Status</div>
                <div className="col-span-1 text-center">Aksi</div>
              </div>

              {/* Data Rows */}
              {sampleData.map((row) => (
                <div
                  key={row.exmrn}
                  className="border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                >
                  {/* Main Row - Clickable */}
                  <div
                    className="cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => toggleRow(row.exmrn)}
                  >
                    {/* Mobile Layout */}
                    <div className="md:hidden p-4 space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-semibold text-lg text-gray-800">
                            {row.exmrn}
                          </div>
                          <div className="text-gray-600">{row.namaBayi}</div>
                          <div className="text-sm text-gray-500">
                            {formatDateTime(row.scheduledAt)}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-gray-400">
                            {expandedRows.includes(row.exmrn) ? "▲" : "▼"}
                          </span>
                        </div>
                      </div>

                      {/* Mobile Action Buttons */}
                      <div className="flex justify-end space-x-2">
                        {!row.authorizedBy ? (
                          <>
                            <button
                              onClick={(e) => handleAuthorize(row.exmrn, e)}
                              className="bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded text-xs transition-colors"
                              title="Otorisasi"
                              disabled={loading} // Disable button during authorization
                            >
                              {loading ? (
                                <div className="inline-block animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                              ) : (
                                "Otorisasi"
                              )}
                            </button>
                          </>
                        ) : (
                          <span
                            className={`px-3 py-1 rounded text-sm font-medium ${
                              row.authorizedBy
                                ? "bg-green-100 text-green-800 border border-green-200"
                                : "bg-red-100 text-red-800 border border-red-200"
                            }`}
                          >
                            {row.authorizedBy && "✓ Authorized"}{" "}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Desktop Layout */}
                    <div className="hidden md:grid md:grid-cols-12 p-4 items-center">
                      <div className="col-span-3 font-medium text-gray-800">
                        {row.exmrn}
                      </div>
                      <div className="col-span-3 text-gray-700">
                        {row.namaBayi}
                      </div>
                      <div className="col-span-3 text-gray-600">
                        {formatDateTime(row.scheduledAt)}
                      </div>
                      <div className="col-span-2">
                        {!row.authorizedBy ? (
                          <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-sm font-medium">
                            Pending
                          </span>
                        ) : (
                          <span
                            className={`px-2 py-1 rounded text-sm font-medium ${
                              row.authorizedBy
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {row.authorizedBy && "✓ Terotorisasi"}{" "}
                          </span>
                        )}
                      </div>
                      <div className="col-span-1 flex justify-center space-x-1">
                        {!row.authorizedBy ? (
                          <>
                            <button
                              onClick={(e) => handleAuthorize(row.exmrn, e)}
                              className="bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded text-xs transition-colors"
                              title="Otorisasi"
                              disabled={loading} // Disable button during authorization
                            >
                              {loading ? (
                                <div className="inline-block animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                              ) : (
                                "Otorisasi"
                              )}
                            </button>
                          </>
                        ) : (
                          <span className="text-gray-400">
                            {expandedRows.includes(row.exmrn) ? "▲" : "▼"}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {expandedRows.includes(row.exmrn) && (
                    <div className="border-t bg-gray-50 p-4 animate-fadeIn">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                            Tanggal Lahir
                          </p>
                          <p className="text-gray-800">
                            {new Date(row.tanggalLahir).toLocaleDateString(
                              "id-ID"
                            )}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                            Jenis Kelamin
                          </p>
                          <p className="text-gray-800">{row.jenisKelamin}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                            Hasil Pemeriksaan
                          </p>
                          <p className="text-gray-800">
                            {row.hasilPemeriksaan || "-"}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                            Nama Orang Tua
                          </p>
                          <p className="text-gray-800">
                            {row.namaOrangTua || "-"}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                            Asal Faskes
                          </p>
                          <p className="text-gray-800">{row.sentBy || "-"}</p>
                        </div>
                        {row.approvedBy && (
                          <div className="space-y-1">
                            <p className="text-xs font-medium text-green-600 uppercase tracking-wide">
                              Disetujui Oleh
                            </p>
                            <p className="text-green-800 font-medium">
                              {row.approvedBy}
                            </p>
                          </div>
                        )}
                        {row.authorizedBy && (
                          <div className="space-y-1">
                            <p className="text-xs font-medium text-green-600 uppercase tracking-wide">
                              Diotorisasi Oleh
                            </p>
                            <p className="text-green-800 font-medium">
                              {row.authorizedBy}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {/* Empty State */}
              {sampleData.length === 0 && !loading && (
                <div className="text-center py-12">
                  <div className="text-gray-400 text-6xl mb-4">📋</div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Tidak ada data ditemukan
                  </h3>
                  <p className="text-gray-600">
                    Coba Ubah Filter Tanggal & Waktu Pencarian Anda
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <style jsx>{`
          @keyframes fadeIn {
            from {
              opacity: 0;
              transform: translateY(-10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          .animate-fadeIn {
            animation: fadeIn 0.2s ease-out;
          }
        `}</style>
      </section>
    </section>
  );
};

export default Authorize;
