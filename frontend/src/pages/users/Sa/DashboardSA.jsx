import React, { useContext, useState, useEffect, useRef } from "react";
import { Link, Outlet } from "react-router-dom";
import axios from "axios";
import { UserContext } from "../../../contexts/UserContext";
import {
  searchAnggotaByNama,
  searchAnggotaByNip,
  searchAnggotaByNoAnggota,
} from "../../../controllers/samplesController";
import ErrorModal from "../../Components/ErrorModal";
import ServerMessageDialog from "../../../components/ui/ServerMessageDialog";
import SuccessModal from "@/pages/Components/SuccessModal";

const Dashboard = () => {
  const { user } = useContext(UserContext);
  const [selectedAnggota, setSelectedAnggota] = useState(null);
  const [serverMessage, setServerMessage] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchType, setSearchType] = useState("auto"); // auto, nama, nip
  const [informasiAnggota, setInformasiAnggota] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isServerDialogOpen, setIsServerDialogOpen] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const debounceTimeoutRef = useRef(null);
  const lokasi = localStorage.getItem("lokasi");
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateMessage, setUpdateMessage] = useState("");
  const [isUpdatingKehadiran, setIsUpdatingKehadiran] = useState(false);
  const nip = selectedAnggota?.nip;
  const [isOpen, setIsOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);

  const showServerMessage = (message) => {
    setServerMessage(message);
    setIsServerDialogOpen(true);
  };

  const openNav = () => {
    setNavOpen(true);
  };

  const closeNav = () => {
    setNavOpen(false);
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return "-";

    const date = new Date(dateString);
    const options = {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false, // Gunakan format 24 jam (hh:mm)
    };

    const formatted = date.toLocaleString("id-ID", options);

    // Mengganti format default (misal: "21 Agu 2025 14.15") menjadi "21-Agu-2025 14:15"
    const parts = formatted.split(" ");
    const datePart = parts[0].replace(/\./g, ""); // Menghapus titik pada hari dan bulan
    const monthPart = parts[1];
    const yearPart = parts[2];
    const timePart = parts[3].replace(/\./g, ":"); // Mengganti titik pada jam

    return `${datePart}-${monthPart}-${yearPart} ${timePart}`;
  };

  const handleUpdateKehadiran = async (nip) => {
    try {
      const lokasi = localStorage.getItem("lokasi");
      const token = localStorage.getItem("token");

      const response = await fetch(`/api/anggota/${nip}/kehadiran`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ lokasi }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Gagal mengupdate data.");
      }

      const data = await response.json();
      console.log("Update berhasil:", data.data);

      // Refresh data di UI setelah berhasil
      handleSearch(true);
    } catch (error) {
      console.error("Terjadi kesalahan saat update kehadiran:", error.message);
      // Anda bisa menampilkan notifikasi error ke pengguna di sini
    }
  };

  // Function untuk menghitung umur
  const calculateAge = (birthDate) => {
    if (!birthDate) return "-";

    const today = new Date();
    const birth = new Date(birthDate);

    let years = today.getFullYear() - birth.getFullYear();
    let months = today.getMonth() - birth.getMonth();
    let days = today.getDate() - birth.getDate();

    // Koreksi kalau bulan negatif
    if (months < 0) {
      years--;
      months += 12;
    }

    // Koreksi kalau hari negatif
    if (days < 0) {
      months--;
      const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      days += prevMonth.getDate();
      if (months < 0) {
        years--;
        months += 12;
      }
    }

    return `${years} Tahun ${months} Bulan ${days} Hari`;
  };

  const detectSearchType = (query) => {
    // Jika berisi angka saja atau sebagian besar angka, kemungkinan NIP
    const isNumeric = /^\d+$/.test(query.trim());
    return isNumeric ? "nip" : "nama";
  };

  // Debounced search function
  useEffect(() => {
    // Clear previous timeout
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    // Only search if query has content and minimum 2 characters
    if (searchQuery.trim() && searchQuery.trim().length >= 2) {
      debounceTimeoutRef.current = setTimeout(() => {
        handleSearch(true); // true flag indicates this is auto-search
      }, 600);
    } else {
      // Clear results if query is too short
      setSearchResults([]);
      setShowResults(false);
      setSelectedAnggota(null);
    }

    // Cleanup timeout on unmount
    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, [searchQuery, searchType]);

  const handleSearch = async (isAutoSearch = false) => {
    try {
      if (!searchQuery.trim()) {
        if (!isAutoSearch) {
          setErrorMsg("Masukkan Nama atau NIP Anggota");
        }
        return;
      }

      // Don't show alert for short queries in auto search
      if (isAutoSearch && searchQuery.trim().length < 2) {
        return;
      }

      setIsLoading(true);
      setSelectedAnggota(null);
      let results = [];

      if (searchType === "auto") {
        const detectedType = detectSearchType(searchQuery);
        if (detectedType === "nip") {
          results = await searchAnggotaByNip(searchQuery);
        } else {
          results = await searchAnggotaByNama(searchQuery);
        }
      } else if (searchType === "nama") {
        results = await searchAnggotaByNama(searchQuery);
      } else if (searchType === "nip") {
        results = await searchAnggotaByNip(searchQuery);
      } else if (searchType === "no") {
        results = await searchAnggotaByNoAnggota(searchQuery);
      }

      const searchResults = Array.isArray(results) ? results : [results];

      if (searchResults.length === 0) {
        if (!isAutoSearch) {
          setErrorMsg("Anggota tidak ditemukan, coba cek lagi");
          setShowError(true);
        }
        setShowResults(false);
        setSearchResults([]);
      } else {
        setSearchResults(searchResults);
        setShowResults(true);
        if (searchResults.length === 1) {
          handleSelectAnggota(searchResults[0]);
        }
      }
    } catch (error) {
      if (!isAutoSearch) {
        setErrorMsg(error.message || "Coba Login Kembali");
        setShowError(true);
      }
      setSearchResults([]);
      setShowResults(false);
      setSelectedAnggota(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectAnggota = (anggota) => {
    setSelectedAnggota(anggota);
    setInformasiAnggota(anggota.informasiAnggota || "");
  };

  const clearSearch = () => {
    // Clear debounce timeout when clearing search
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    setSelectedAnggota(null);
    setSearchResults([]);
    setSearchQuery("");
    setInformasiAnggota("");
    setShowResults(false);
  };

  const handleKehadiran = async () => {
    if (!selectedAnggota) return;

    setIsUpdating(true);
    setUpdateMessage("");

    try {
      const userLokasi = localStorage.getItem("lokasi");

      const result = await updateKehadiran(selectedAnggota.nip, userLokasi);

      if (result.success) {
        setUpdateMessage("✅ Kehadiran berhasil dicatat");
        // Update selected anggota dengan data terbaru
        setSelectedAnggota(result.data);

        // Reset message setelah 3 detik
        setTimeout(() => setUpdateMessage(""), 3000);
      }
    } catch (error) {
      setUpdateMessage(`❌ ${error.message}`);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <section className="card p-6 bg-white shadow-md rounded-lg">
      <section
        className={`min-h-screen bg-zinc-50 transition-all duration-300 ${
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
                to="/simpanan"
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
                      d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 0h.008v.008H18V10.5Zm-12 0h.008v.008H6V10.5Z"
                    />
                  </svg>
                  Simpanan
                </span>
              </Link>

              <Link
                to="/pinjaman"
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
                      d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m3.75 9v7.5m2.25-6.466a9.016 9.016 0 0 0-3.461-.203c-.536.072-.974.478-1.021 1.017a4.559 4.559 0 0 0-.018.402c0 .464.336.844.775.994l2.95 1.012c.44.15.775.53.775.994 0 .136-.006.27-.018.402-.047.539-.485.945-1.021 1.017a9.077 9.077 0 0 1-3.461-.203M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
                    />
                  </svg>
                  Pinjaman
                </span>
              </Link>

              <Link
                to="/usermanagement"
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
                      d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z"
                    />
                  </svg>
                  Manage User
                </span>
              </Link>

              <Link
                to="/report-anggota"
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
                      d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184"
                    />
                  </svg>
                  Laporan
                </span>
              </Link>
            </div>
            <div className="p-4 text-sm border-t bg-[#008b02] border-neutral-50 text-neutral-50 font-medium whitespace-nowrap overflow-hidden">
              © 2025 Koperasi RSCM
            </div>
          </div>
        </div>

        {/* Footer */}

        {/* Konten Utama - Menggunakan layout yang lebih responsif */}
        <div className="absolute inset-0 z-0 opacity-20 bg-[url('/LogoKoperasi.png')] bg-contain bg-center bg-no-repeat scale-75 pointer-events-none"></div>
        <main className="flex-1 p-4 md:p-8">
          <div className="mx-auto max-w-7xl">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-4xl font-extrabold text-gray-900 mb-2 tracking-tight">
                PENCARIAN ANGGOTA
              </h1>
              <p className="text-gray-600 text-lg">CARI IDENTITAS ANGGOTA.</p>
              <p className="mt-2 text-sm text-gray-500">
                📍LOKASI :{" "}
                <span className="font-semibold text-gray-700">
                  {localStorage.getItem("lokasi")}
                </span>
              </p>
            </div>

            {/* Unified Search Card */}
            <div className="bg-zinc-50 rounded-2xl shadow-xl border border-gray-200 p-6 md:p-8 hover:shadow-2xl transition-all duration-300 mb-8">
              <div className="flex items-start mb-6">
                <div className="w-14 h-14 flex-shrink-0 bg-blue-500 rounded-full flex items-center justify-center mr-4 shadow-md">
                  <svg
                    className="w-8 h-8 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    ></path>
                  </svg>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">
                    CARI ANGGOTA
                  </h3>
                  <p className="text-gray-500 mt-1">
                    MASUKKAN NIP ATAU NAMA ANGGOTA.
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="relative">
                  <input
                    type="text"
                    className="w-full border-2 border-gray-200 p-4 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all duration-300 pl-12 text-lg text-gray-800"
                    placeholder={
                      searchType === "auto"
                        ? "Masukkan Nama Anggota atau NIP..."
                        : searchType === "nama"
                        ? "Masukkan Nama Anggota..."
                        : "Masukkan NIP Anggota..."
                    }
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSearch(false)}
                  />
                  <svg
                    className="w-6 h-6 text-gray-400 absolute left-4 top-1/2 transform -translate-y-1/2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    ></path>
                  </svg>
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
                </div>

                {/* Search hint based on type */}
                <div className="text-sm text-gray-500 bg-gray-50 p-3 rounded-lg">
                  {searchType === "auto" && (
                    <span>
                      ⚡<strong>Live Search:</strong> Pencarian Otomatis Dimulai
                      Setelah Mengetik Minimal 2 Karakter. Sistem Akan
                      Mendeteksi NIP (Angka) Atau Nama (Huruf). 🪪
                    </span>
                  )}
                  {searchType === "nama" && (
                    <span>
                      👤 <strong>Mode Nama + Live Search:</strong> Pencarian
                      nama otomatis setelah mengetik minimal 2 karakter.
                    </span>
                  )}
                  {searchType === "nip" && (
                    <span>
                      🆔 <strong>Mode NIP + Live Search:</strong> Pencarian NIP
                      otomatis setelah mengetik minimal 2 karakter.
                    </span>
                  )}
                </div>

                {/*<div className="flex flex-col sm:flex-row gap-3">
                  <button
                    className="flex-1 bg-blue-600 text-white py-4 px-6 rounded-xl hover:bg-blue-700 transition-all duration-300 font-semibold shadow-md disabled:opacity-50 disabled:cursor-not-allowed text-lg"
                    onClick={() => handleSearch(false)}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <span className="flex items-center justify-center">
                        <svg
                          className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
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
                        Mencari...
                      </span>
                    ) : (
                      "🔍 Cari Manual"
                    )}
                  </button>
                </div>
*/}
              </div>
            </div>

            {/* Search Results List */}
            {showResults && searchResults.length > 0 && !selectedAnggota && (
              <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6 md:p-8 mb-8 animate-fadeIn">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center mr-4">
                      <svg
                        className="w-6 h-6 text-white"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                        ></path>
                      </svg>
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-800">
                        Hasil Pencarian
                      </h2>
                      <p className="text-gray-500">
                        Ditemukan {searchResults.length} anggota
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  {searchResults.map((anggota, index) => (
                    <div
                      key={index}
                      className="border border-gray-200 rounded-xl p-4 hover:border-blue-400 hover:shadow-lg transition-all duration-300 cursor-pointer group"
                      onClick={() => handleSelectAnggota(anggota)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-bold text-lg">
                              {anggota.namaAnggota
                                ? anggota.namaAnggota.charAt(0).toUpperCase()
                                : "?"}
                            </span>
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">
                              {anggota.namaAnggota || "Nama tidak tersedia"}
                            </h3>
                            {/* Bagian NIP dan Kehadiran diubah */}
                            <div className="flex items-center space-x-4">
                              <p className="text-sm text-gray-500">
                                NIP:{" "}
                                <span className="font-medium text-gray-700">
                                  {anggota.nip || "-"}
                                </span>
                              </p>
                              {/* Status Kehadiran dengan warna dinamis */}
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                                  anggota.kehadiran === "HADIR"
                                    ? "bg-dark-green 400 text-white"
                                    : "bg-gray-100 text-gray-600"
                                }`}
                              >
                                {anggota.kehadiran || "BELUM ABSEN"}
                              </span>
                            </div>
                            {/* Hapus h3 untuk kehadiran dari lokasi lama */}
                          </div>
                        </div>
                        <div className="flex-shrink-0">
                          {anggota.informasi ? (
                            <span
                              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                                anggota.informasi.includes("MENINGGAL") ||
                                anggota.informasi.includes("RESIGN") ||
                                anggota.informasi.includes("PENSIUN") ||
                                anggota.informasi.includes("PINDAH KERJA") ||
                                anggota.informasi.includes("BERHENTI") ||
                                anggota.informasi.includes("TIDAK AKTIF")
                                  ? "bg-red-100 text-red-800"
                                  : anggota.informasi.includes("ANGGOTA BARU")
                                  ? "bg-green-100 text-green-800"
                                  : "bg-green-100 text-green-800"
                              }`}
                            >
                              {anggota.informasi}
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                              Belum ada status
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 text-center">
                  <p className="text-sm text-gray-500">
                    💡 Klik Pada Salah Satu Anggota Untuk Melihat Detail Lebih
                    Lengkap.
                  </p>
                </div>
              </div>
            )}

            {/* No Results Message */}
            {showResults && searchResults.length === 0 && !isLoading && (
              <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8 mb-8 text-center animate-fadeIn">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg
                    className="w-8 h-8 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    ></path>
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  Anggota Tidak Ditemukan!
                </h3>
                <p className="text-gray-500 mb-4">
                  Pastikan nama atau NIP yang Anda masukkan sudah benar.
                </p>
                <button
                  onClick={clearSearch}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Coba Pencarian Lain
                </button>
              </div>
            )}

            {/* Detail Anggota */}
            {selectedAnggota && (
              <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6 md:p-8 animate-fadeIn">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
                  <div className="flex items-center">
                    <div className="w-14 h-14 bg-green-500 rounded-2xl flex items-center justify-center mr-4">
                      <svg
                        className="w-8 h-8 text-white"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        ></path>
                      </svg>
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-gray-800">
                        Detail Anggota
                      </h2>
                      <p className="text-gray-500">
                        Informasi lengkap anggota terpilih.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {/* Sebelah Kiri*/}
                  <div className="space-y-4">
                    <div className="bg-gray-100 rounded-xl p-4">
                      <label className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                        NIP
                      </label>
                      <p className="text-xl font-semibold text-gray-800 mt-1">
                        {selectedAnggota.nip || "-"}
                      </p>
                    </div>

                    <div className="bg-gray-100 rounded-xl p-4">
                      <label className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                        Nama Anggota
                      </label>
                      <p className="text-xl font-semibold text-gray-800 mt-1">
                        {selectedAnggota.namaAnggota || "-"}
                      </p>
                    </div>

                    <div className="bg-gray-100 rounded-xl p-4">
                      <label className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                        Tanggal Lahir
                      </label>
                      <p className="text-xl font-semibold text-gray-800 mt-1">
                        {selectedAnggota.tanggalLahir
                          ? new Date(
                              selectedAnggota.tanggalLahir
                            ).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })
                          : "-"}
                      </p>
                    </div>

                    <div className="bg-gray-100 rounded-xl p-4">
                      <label className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                        Umur
                      </label>
                      <p className="text-xl font-semibold text-gray-800 mt-1">
                        {calculateAge(selectedAnggota.tanggalLahir)}
                      </p>
                    </div>

                    <div className="bg-gray-100 rounded-xl p-4">
                      <label className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                        Departemen
                      </label>
                      <p className="text-xl font-semibold text-gray-800 mt-1">
                        {selectedAnggota.dept || "-"}
                      </p>
                    </div>

                    <div className="bg-gray-100 rounded-xl p-4">
                      <label className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                        NO HP
                      </label>
                      <p className="text-xl font-semibold text-gray-800 mt-1">
                        {selectedAnggota.noHp || "-"}
                      </p>
                    </div>
                  </div>

                  {/* Sebelah Kanan*/}
                  <div className="space-y-4">
                    <div className="bg-gray-100 rounded-xl p-4">
                      <label className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                        Lokasi
                      </label>
                      <p className="text-xl font-semibold text-gray-800 mt-1">
                        {selectedAnggota.lokasi || "-"}
                      </p>
                    </div>

                    <div className="bg-gray-100 rounded-xl p-4">
                      <label className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                        Kehadiran
                      </label>
                      <div className="mt-2">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                            selectedAnggota.kehadiran === "HADIR"
                              ? "bg-green-100 text-green-800"
                              : selectedAnggota.kehadiran === "TIDAK_HADIR"
                              ? "bg-red-100 text-red-800"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          <div
                            className={`w-2 h-2 rounded-full mr-2 ${
                              selectedAnggota.kehadiran === "HADIR"
                                ? "bg-green-400"
                                : selectedAnggota.kehadiran === "TIDAK_HADIR"
                                ? "bg-red-400"
                                : "bg-gray-400"
                            }`}
                          ></div>
                          {selectedAnggota.kehadiran === "HADIR"
                            ? "HADIR"
                            : selectedAnggota.kehadiran === "TIDAK_HADIR"
                            ? "TIDAK HADIR"
                            : "TIDAK HADIR"}
                        </span>
                        {selectedAnggota.waktuKehadiran && (
                          <p className="text-xs text-gray-500 mt-1">
                            Waktu:{" "}
                            {new Date(
                              selectedAnggota.waktuKehadiran
                            ).toLocaleString("id-ID")}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="bg-gray-100 rounded-xl p-4">
                      <label className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                        Informasi Anggota
                      </label>
                      <div className="mt-2">
                        {selectedAnggota.informasi ? (
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                              selectedAnggota.informasi.includes("MENINGGAL") ||
                              selectedAnggota.informasi.includes("RESIGN") ||
                              selectedAnggota.informasi.includes("PENSIUN") ||
                              selectedAnggota.informasi.includes("BERHENTI") ||
                              selectedAnggota.informasi.includes("PINDAH") ||
                              selectedAnggota.informasi.includes("TIDAK AKTIF")
                                ? "bg-red-100 text-red-800"
                                : selectedAnggota.informasi.includes(
                                    "ANGGOTA BARU"
                                  )
                                ? "bg-green-100 text-green-800"
                                : "bg-green-100 text-green-800"
                            }`}
                          >
                            <div
                              className={`w-2 h-2 rounded-full mr-2 ${
                                selectedAnggota.informasi.includes(
                                  "MENINGGAL"
                                ) ||
                                selectedAnggota.informasi.includes(
                                  "PINDAH KERJA"
                                ) ||
                                selectedAnggota.informasi.includes("RESIGN") ||
                                selectedAnggota.informasi.includes("PENSIUN") ||
                                selectedAnggota.informasi.includes(
                                  "BERHENTI"
                                ) ||
                                selectedAnggota.informasi.includes(
                                  "TIDAK AKTIF"
                                )
                                  ? "bg-red-400"
                                  : selectedAnggota.informasi.includes(
                                      "ANGGOTA BARU"
                                    )
                                  ? "bg-green-400"
                                  : "bg-green-400"
                              }`}
                            ></div>
                            {selectedAnggota.informasi}
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                            <div className="w-2 h-2 bg-yellow-400 rounded-full mr-2"></div>
                            Informasi Belum Ditetapkan
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="bg-gray-100 rounded-xl p-4">
                      <label className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                        TANGGAL MASUK
                      </label>
                      <p className="text-xl font-semibold text-gray-800 mt-1">
                        {selectedAnggota.tglMasuk
                          ? new Date(
                              selectedAnggota.tglMasuk
                            ).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short", // "Jan"
                              year: "numeric",
                            })
                          : "-"}
                      </p>
                    </div>

                    <div className="bg-gray-100 rounded-xl p-4">
                      <label className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                        HADIR PADA
                      </label>
                      <p className="text-xl font-semibold text-gray-800 mt-1">
                        {formatDateTime(selectedAnggota.waktuKehadiran)}
                      </p>
                    </div>

                    <button
                      onClick={handleUpdateKehadiran}
                      disabled={
                        isUpdatingKehadiran ||
                        selectedAnggota.kehadiran === "HADIR" ||
                        [
                          "RESIGN",
                          "MENINGGAL",
                          "PENSIUN",
                          "TIDAK AKTIF",
                          "PINDAH KERJA",
                          "BERHENTI",
                        ].some((status) =>
                          selectedAnggota.informasi
                            ?.toUpperCase()
                            .includes(status)
                        )
                      }
                      className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                        isUpdatingKehadiran ||
                        selectedAnggota.kehadiran === "HADIR" ||
                        [
                          "RESIGN",
                          "MENINGGAL",
                          "PENSIUN",
                          "TIDAK AKTIF",
                          "PINDAH KERJA",
                          "BERHENTI",
                        ].some((status) =>
                          selectedAnggota.informasi
                            ?.toUpperCase()
                            .includes(status)
                        )
                          ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                          : "bg-green-600 text-white hover:bg-green-700 shadow-md hover:shadow-lg"
                      }`}
                    >
                      {isUpdatingKehadiran ? (
                        <span className="flex items-center">
                          <svg
                            className="animate-spin -ml-1 mr-2 h-4 w-4"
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
                          Memproses...
                        </span>
                      ) : selectedAnggota.kehadiran === "HADIR" ? (
                        <span className="flex items-center">
                          <svg
                            className="w-4 h-4 mr-2"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M5 13l4 4L19 7"
                            ></path>
                          </svg>
                          SUDAH HADIR
                        </span>
                      ) : (
                        <span className="flex items-center">
                          <svg
                            className="w-4 h-4 mr-2"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M12 4v16m8-8H4"
                            ></path>
                          </svg>
                          TANDAI HADIR
                        </span>
                      )}
                    </button>
                  </div>
                </div>

                {/* Tombol kembali ke pencarian */}
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <button
                    onClick={() => {
                      setSelectedAnggota(null);
                      setShowResults(true);
                    }}
                    className="bg-gray-600 text-white px-6 py-3 rounded-xl hover:bg-gray-700 transition-all duration-300 font-semibold shadow-md"
                  >
                    ← Kembali ke Hasil Pencarian
                  </button>
                </div>
              </div>
            )}

            {/* Loading State */}
            {isLoading && (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
              </div>
            )}
          </div>
        </main>

        {/* Custom CSS for animations */}
        <style jsx>{`
          @keyframes fadeIn {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          .animate-fadeIn {
            animation: fadeIn 0.5s ease-out;
          }
        `}</style>
        <ServerMessageDialog
          open={isServerDialogOpen}
          onClose={() => setIsServerDialogOpen(false)}
          onOpenChange={setIsServerDialogOpen}
          title="Pesan Sistem"
          message={serverMessage}
        />
      </section>
    </section>
  );
};

export default Dashboard;
