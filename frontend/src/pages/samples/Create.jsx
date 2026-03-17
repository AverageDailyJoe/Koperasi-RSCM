import { useContext, useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createSamples } from "../../controllers/samplesController";
import Alert from "../../components/Alert";
import { SampleContext } from "../../contexts/SampleContext";
import { UserContext } from "../../contexts/UserContext";

// Function to generate MRN
const generateEXMRN = () => {
  const date = new Date();
  const prefix = "EX"; // Fixed prefix
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  const randomNumber = Math.floor(1000 + Math.random() * 9000); // Generates a number between 1000 and 9999

  return `${prefix}${day}${month}${year}${randomNumber}`; // Return formatted MRN
};

const Create = () => {
  // Use Sample context
  const { samples, setSamples } = useContext(SampleContext);
  const { user } = useContext(UserContext);
  // Use navigate hook
  const navigate = useNavigate();
  const [navOpen, setNavOpen] = useState(false);

  const openNav = () => {
    setNavOpen(true);
  };

  const closeNav = () => {
    setNavOpen(false);
  };

  // Loading state
  const [loading, setLoading] = useState(true);
  const [todaySamples, setTodaySamples] = useState([]);
  // Error state
  const [error, setError] = useState(null);

  // Form data state
  const [formData, setFormData] = useState({
    namaBayi: "",
    jenisKelamin: "",
    tanggalLahir: "",
    tanggalPemeriksaan: "",
    namaOrangTua: "",
    nikOrangTua: "",
    Phone: "",
    Pemeriksaan: "",
    mrn: "",
    exmrn: "",
    faskes: user?.faskes || "",
  });

  /**
   * Handles the form submission for creating a new sample.
   * @param {Event} e The form submission event.
   */
  const handleCreate = async (e) => {
    e.preventDefault();

    const {
      mrn,
      namaBayi,
      jenisKelamin,
      tanggalLahir,
      tanggalPemeriksaan,
      namaOrangTua,
      nikOrangTua,
      faskes,
      Phone,
      Pemeriksaan,
      exmrn,
    } = formData;

    if (
      !exmrn ||
      !namaBayi ||
      !mrn ||
      !jenisKelamin ||
      !tanggalLahir ||
      !tanggalPemeriksaan ||
      !namaOrangTua ||
      !nikOrangTua ||
      !Phone ||
      !Pemeriksaan ||
      !faskes
    ) {
      setError("Pastikan semua field wajib diisi.");
      return;
    }

    try {
      const data = await createSamples(formData);
      setSamples([...samples, data.sample]);

      // Tampilkan pop-up notifikasi sukses
      alert("Sampel berhasil dibuat!");

      // Reload halaman untuk memastikan data terbaru dimuat
      window.location.reload();
    } catch (error) {
      setError(error.message);
    }
  };

  /**
   * Handles input changes.
   * @param {Event} e The input change event.
   */
  const handleInputChange = (e) => {
    const { name, value } = e.target; // Ambil name dan value dari input
    setFormData((prevState) => ({
      ...prevState, // Salin state sebelumnya
      [name]: value, // Update field berdasarkan name
    }));
  };

  /**
   * Handles the action for generating MRN.
   */
  const handleGenerateEXMRN = () => {
    const newEXMRN = generateEXMRN(); // Generate a new EXMRN
    setFormData((prevState) => ({
      ...prevState,
      exmrn: newEXMRN, // Update only the exmrn field
    }));
  };

  return (
    <section className="min-h-screen bg-gray-50">
      {/* Sidebar Overlay */}
      {navOpen && (
        <div 
          className="fixed inset-0 bg-opacity-50 z-30"
          onClick={closeNav}
        />
      )}
  
      {/* Burger Icon */}
      <button
        onClick={openNav}
        className="fixed z-40 p-3 top-4 left-4 "
      >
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
              to="/faskes-dashboard"
              className="block py-3 px-4 rounded-lg hover:bg-blue-50 hover:text-blue-600 text-gray-700 transition-colors"
            >
              <span className="flex items-center">
                <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                Dashboard
              </span>
            </Link>
            <Link
              to="/my-sample"
              className="block py-3 px-4 rounded-lg hover:bg-blue-50 hover:text-blue-600 text-gray-700 transition-colors"
            >
              <span className="flex items-center">
                <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                List Sample
              </span>
            </Link>
            <Link
              to="/faskes-result"
              className="block py-3 px-4 rounded-lg hover:bg-blue-50 hover:text-blue-600 text-gray-700 transition-colors"
            >
              <span className="flex items-center">
                <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Result Sample
              </span>
            </Link>
            <Link
              to="/faskes-report"
              className="block py-3 px-4 rounded-lg hover:bg-blue-50 hover:text-blue-600 text-gray-700 transition-colors"
            >
              <span className="flex items-center">
                <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Rekap Laporan
              </span>
            </Link>
          </div>
        </div>
      </div>
  
      {/* Main Content */}
      <div className={`pt-16 pb-8 transition-all duration-300 ${navOpen ? "pl-64" : "pl-0"}`}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Daftar Sample Baru</h1>
            <p className="text-gray-600">Isi form berikut untuk menambahkan sample baru</p>
          </div>
  
          {/* Form Card */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden p-6 sm:p-8">
            <div className="mb-6 flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-800">Informasi Sample</h2>
              <button
                type="button"
                onClick={handleGenerateEXMRN}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <svg className="-ml-1 mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Generate EXMRN
              </button>
            </div>
  
            {formData.exmrn && (
              <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm font-medium text-blue-800">Generated EXMRN:</p>
                <p className="text-xl font-bold text-blue-900">{formData.exmrn}</p>
              </div>
            )}
  
            <form onSubmit={handleCreate} className="space-y-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="mrn" className="block text-sm font-medium text-gray-700 mb-1">
                    MRN
                  </label>
                  <input
                    type="text"
                    id="mrn"
                    name="mrn"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    value={formData.mrn}
                    onChange={handleInputChange}
                    autoFocus
                  />
                </div>
  
                <div>
                  <label htmlFor="namaBayi" className="block text-sm font-medium text-gray-700 mb-1">
                    Nama Pasien
                  </label>
                  <input
                    type="text"
                    id="namaBayi"
                    name="namaBayi"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    value={formData.namaBayi}
                    onChange={handleInputChange}
                  />
                </div>
  
                <div>
                  <label htmlFor="jenisKelamin" className="block text-sm font-medium text-gray-700 mb-1">
                    Jenis Kelamin
                  </label>
                  <select
                    id="jenisKelamin"
                    name="jenisKelamin"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    value={formData.jenisKelamin}
                    onChange={handleInputChange}
                  >
                    <option value="">Pilih Jenis Kelamin</option>
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>
  
                <div>
                  <label htmlFor="tanggalLahir" className="block text-sm font-medium text-gray-700 mb-1">
                    Tanggal Lahir
                  </label>
                  <input
                    type="date"
                    id="tanggalLahir"
                    name="tanggalLahir"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    value={formData.tanggalLahir}
                    onChange={handleInputChange}
                  />
                </div>
  
                <div>
                  <label htmlFor="tanggalPemeriksaan" className="block text-sm font-medium text-gray-700 mb-1">
                    Tanggal Pemeriksaan
                  </label>
                  <input
                    type="date"
                    id="tanggalPemeriksaan"
                    name="tanggalPemeriksaan"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    value={formData.tanggalPemeriksaan}
                    onChange={handleInputChange}
                  />
                </div>
  
                <div>
                  <label htmlFor="namaOrangTua" className="block text-sm font-medium text-gray-700 mb-1">
                    Nama Orang Tua
                  </label>
                  <input
                    type="text"
                    id="namaOrangTua"
                    name="namaOrangTua"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    value={formData.namaOrangTua}
                    onChange={handleInputChange}
                  />
                </div>
  
                <div>
                  <label htmlFor="nikOrangTua" className="block text-sm font-medium text-gray-700 mb-1">
                    NIK Orang Tua
                  </label>
                  <input
                    type="text"
                    id="nikOrangTua"
                    name="nikOrangTua"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    value={formData.nikOrangTua}
                    onChange={handleInputChange}
                  />
                </div>
  
                <div>
                  <label htmlFor="Phone" className="block text-sm font-medium text-gray-700 mb-1">
                    No Telepon
                  </label>
                  <input
                    type="text"
                    id="Phone"
                    name="Phone"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    value={formData.Phone}
                    onChange={handleInputChange}
                  />
                </div>
  
                <div>
                  <label htmlFor="faskes" className="block text-sm font-medium text-gray-700 mb-1">
                    Faskes
                  </label>
                  <input
                    type="text"
                    id="faskes"
                    name="faskes"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-100 cursor-not-allowed"
                    value={formData.faskes}
                    readOnly
                    disabled
                  />
                </div>
                  
                <div className="sm:col-span-2">
                  <label htmlFor="Pemeriksaan" className="block text-sm font-medium text-gray-700 mb-1">
                    Pemeriksaan
                  </label>
                  <input
                    type="text"
                    id="Pemeriksaan"
                    name="Pemeriksaan"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    value={formData.Pemeriksaan}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
  
              <div className="flex justify-end pt-4">
                <button
                  type="submit"
                  className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <svg className="-ml-1 mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Create Sample
                </button>
              </div>
            </form>
  
            {error && (
              <div className="mt-6 p-4 bg-red-50 rounded-lg border border-red-200">
                <p className="text-sm font-medium text-red-800">{error}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Create;
