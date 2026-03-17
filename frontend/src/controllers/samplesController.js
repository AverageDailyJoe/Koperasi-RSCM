import axios from "axios";
import moment from "moment";
/**Format YYYY-MM-DD */
const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toISOString().split("T")[0]; // Returns YYYY-MM-DD
};

/************************************ Get All Sample ************************************/
const getSamples = async () => {
  const res = await fetch("/api/samples");
  const data = await res.json();

  if (!res.ok) {
    throw Error(data.error);
  }

  // Format the tanggalPemeriksaan field using Moment.js
  const formattedSamples = data.samples.map((sample) => ({
    ...sample,
    tanggalPemeriksaan: moment(sample.tanggalPemeriksaan).format("YYYY-MM-DD"), // Format to YYYY-MM-DD
  }));

  return { ...data, samples: formattedSamples }; // Return the formatted samples
};

/**************************** Get user samples  ******************************/
const getUserSamples = async () => {
  const res = await fetch("/api/samples/user", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  const data = await res.json();

  if (!res.ok) {
    throw Error(data.error);
  }

  // Format the tanggalPemeriksaan field using Moment.js
  const formattedSamples = data.samples.map((sample) => ({
    ...sample,
    tanggalPemeriksaan: moment(sample.tanggalPemeriksaan).format("YYYY-MM-DD"), // Format to YYYY-MM-DD
  }));

  return { ...data, samples: formattedSamples }; // Return the formatted samples
};
/************************************ Create New Sample ************************************/
const createSamples = async (formData) => {
  // Validasi semua field dalam formData
  for (const [key, value] of Object.entries(formData)) {
    if (!value) {
      console.error(`${key} is empty`); // Log field yang kosong
    }
  }

  if (Object.values(formData).some((field) => !field)) {
    throw Error("Pesan Client: Isi Semua Bidang"); // Pesan error jika ada field kosong
  }

  try {
    // Kirim data ke server
    const res = await fetch("/api/samples", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`, // Token untuk autentikasi
      },
      body: JSON.stringify(formData), // Kirim formData sebagai body
    });

    const data = await res.json();

    if (!res.ok) {
      throw Error(data.error); // Tangani error dari server
    }

    // Pesan sukses dan jadwal
    console.log("Sample berhasil didaftarkan dan dijadwalkan:");
    console.log(`Tanggal Jadwal: ${data.scheduledDate}`);
    console.log(`Slot Waktu: ${data.scheduledSlot}`);

    return data; // Kembalikan data dari server (termasuk jadwal)
  } catch (error) {
    console.error("Pesan Client:", error.message); // Log error di sisi client
    throw error; // Lempar kembali error agar dapat ditangani di UI
  }
};

// controllers/samplesController.js (frontend)
const kirimSamples = async ({ mrn, sentBy }) => {
  try {
    const response = await axios.put(
      `/api/samples/${mrn}/send`,
      { sentBy },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error sending sample:", {
      message: error.message,
      response: error.response?.data,
      config: error.config,
    });
    throw error.response?.data || error.message;
  }
};

const otorisasiSamples = async ({ exmrn, authorizedBy }) => {
  try {
    const response = await axios.put(
      `/api/samples/${exmrn}/authorize`,
      { authorizedBy },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error(
      "Error saat mengotorisasi sampel:",
      error.response?.data || error.message
    );
    throw error.response?.data || error.message;
  }
};

const approvisasiSamples = async ({ exmrn, approvedBy }) => {
  try {
    const response = await axios.put(
      `/api/samples/${exmrn}/approve`,
      { approvedBy },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error(
      "Error saat mengotorisasi sampel:",
      error.response?.data || error.message
    );
    throw error.response?.data || error.message;
  }
};

const rejectSamples = async ({ exmrn, rejectedBy }) => {
  try {
    const response = await axios.put(
      `/api/samples/${exmrn}/reject`,
      { rejectedBy },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error(
      "Error saat mengotorisasi sampel:",
      error.response?.data || error.message
    );
    throw error.response?.data || error.message;
  }
};

const getSamplesReportByHour = async (
  startDate,
  endDate,
  startHour,
  endHour
) => {
  // Urutan diubah
  try {
    const response = await axios.get(`api/report/samplebyhour`, {
      params: {
        startDate, // Ini akan menerima startDate
        endDate, // Ini akan menerima endDate
        startHour, // Ini akan menerima startHour
        endHour, // Ini akan menerima endHour
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching samples report by hour:", error); // Lebih baik log error
    throw error; // Re-throw error agar bisa ditangkap di komponen
  }
};

const getSamplesReport = async (startDate, endDate) => {
  try {
    const response = await axios.get(`api/report/`, {
      params: {
        startDate,
        endDate,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

const getAnggotaReport = async (startDate, endDate) => {
  try {
    const response = await axios.get(`api/anggota/report/`, {
      params: {
        startDate,
        endDate,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error:", error.response?.data || error.message);
    throw error.response?.data || error.message;
  }
};

const getUserSamplesReport = async (startDate, endDate) => {
  try {
    const response = await axios.get(`/api/report/user`, {
      params: {
        startDate,
        endDate,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

const getFilteredSamples = async (startDate, endDate) => {
  try {
    const response = await axios.get(`api/samples`, {
      params: {
        startDate,
        endDate,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// samplesController.js
const addSamplesResult = async ({ id, result }) => {
  try {
    const response = await axios.patch(
      // Changed to PATCH to match backend route
      `/api/samples/${id}/result`,
      { hasilPemeriksaan: result },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error:", error.response?.data || error.message);
    throw error.response?.data || error.message;
  }
};
const searchSampleByExmrn = async (exmrn) => {
  try {
    const response = await axios.get(`/api/samples/search/${exmrn}`, {
      // Added leading slash
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error:", error.response?.data || error.message);
    throw error.response?.data || error.message;
  }
};

const searchAnggotaByNama = async (nama) => {
  try {
    const response = await axios.get(`/api/anggota/search/nama`, {
      params: { nama }, // Query parameter
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    return response.data;
  } catch (error) {
     if (error.response?.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("id"); // kalau kamu simpan user id
    localStorage.removeItem("password"); // kalau masih ada
    window.location.href = "/login"; // auto redirect
  }
    console.error("Error:", error.response?.data || error.message);
    throw error.response?.data || error.message;
  }
};

const searchAnggotaByNip = async (nip) => {
  try {
    const response = await axios.get(`/api/anggota/search/nip`, {
      params: { nip }, // Query parameter
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    return response.data;
  } catch (error) {
     if (error.response?.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("id"); // kalau kamu simpan user id
    localStorage.removeItem("password"); // kalau masih ada

    //window.location.href = "/login"; // auto redirect
  }
    console.error("Error:", error.response?.data || error.message);
    throw error.response?.data || error.message;
  }
};

const searchAnggotaByNoAnggota = async (noAnggota) => {
  try {
    const response = await axios.get(
      `/api/anggota/search/noanggota/${noAnggota}`,
      {
        // Added leading slash
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error:", error.response?.data || error.message);
    throw error.response?.data || error.message;
  }
};

const searchSampleByMrn = async (mrn) => {
  try {
    const response = await axios.get(`/api/samples/search/mrn/${mrn}`, {
      // Added leading slash
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error:", error.response?.data || error.message);
    throw error.response?.data || error.message;
  }
};

const getUserSamplesByDate = async (startDate, endDate) => {
  try {
    // Get current user from localStorage
    const user = JSON.parse(localStorage.getItem("user"));

    const response = await axios.get(`api/report`, {
      params: {
        startDate,
        endDate,
        userId: user._id, // Add user ID to the request
      },
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

const getSamplesImprovedWithAutoToday = async (startDate, endDate) => {
  try {
    params;

    if (startDate && endDate) {
      params.startDate = startDate;
      params.endDate = endDate;
    }

    const response = await axios.get(`/api/samples/get-samples-improved`, {
      params,
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
  } catch (error) {
    console.error("[FRONTEND] API Error:", {
      message: error.message,
      response: error.response?.data,
    });
    throw error.response?.data || error.message;
  }
};

export const getFacilitySamples = async (faskes, startDate, endDate) => {
  try {
    console.log("[FRONTEND] Calling API with:", {
      faskes,
      startDate,
      endDate,
    });

    const params = {
      faskes: encodeURIComponent(faskes),
    };

    if (startDate && endDate) {
      params.startDate = startDate;
      params.endDate = endDate;
    }

    const response = await axios.get(`/api/samples/facility-samples`, {
      params,
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    console.log("[FRONTEND] API Response:", response.data);
    return response.data;
  } catch (error) {
    console.error("[FRONTEND] API Error:", {
      message: error.message,
      response: error.response?.data,
    });
    throw error.response?.data || error.message;
  }
};

const getAllSamples = async (startDate, endDate, hasilPemeriksaan) => {
  try {
    console.log("[FRONTEND] Calling API with:", {
      startDate,
      endDate,
      hasilPemeriksaan,
    });

    const params = {};

    if (startDate && endDate) {
      params.startDate = startDate;
      params.endDate = endDate;
    }

    if (hasilPemeriksaan) {
      params.hasilPemeriksaan = hasilPemeriksaan;
    }

    const response = await axios.get(`/api/samples/all-samples`, {
      params,
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    console.log("[FRONTEND] API Response:", response.data);
    return response.data;
  } catch (error) {
    console.error("[FRONTEND] API Error:", {
      message: error.message,
      response: error.response?.data,
    });
    throw error.response?.data || error.message;
  }
};

export const updateHasilPemeriksaan = async (exmrn, hasilPemeriksaan) => {
  try {
    console.log("[FRONTEND] Updating hasil pemeriksaan:", {
      exmrn,
      hasilPemeriksaan,
    });

    const response = await axios.put(
      `/api/samples/update-hasil/${exmrn}`,
      {
        hasilPemeriksaan,
      },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    console.log("[FRONTEND] Update Response:", response.data);
    return response.data;
  } catch (error) {
    console.error("[FRONTEND] Update Error:", {
      message: error.message,
      response: error.response?.data,
    });
    throw error.response?.data || error.message;
  }
};

export const getDashboardStats = async (token) => {
  try {
    const response = await fetch("/api/samples/sample-dashboard", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Gagal mengambil data dashboard");
    }

    return await response.json();
  } catch (err) {
    throw err;
  }
};

// Ambil statistik berdasarkan tanggal tertentu
export const getSampleStatsByDate = async (date) => {
  const response = await fetch("/api/samples/stats-samplebydate", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    params: {
      date: date.toISOString(),
    },
  });
  return response.data;
};

const analisGetSamples = async (startDate, endDate) => {
  try {
    const response = await axios.get(`api/analis-samples/`, {
      params: {
        startDate,
        endDate,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

const fetchHasilByExmrn = async (exmrn) => {
  try {
    const res = await axios.get(`/api/hasil/hasilexmrn/${exmrn}`);
    return res.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Gagal mengambil data hasil"
    );
  }
};

const fetchHasilByMrn = async (mrn) => {
  try {
    const res = await axios.get(`/api/hasil/hasilmrn/${mrn}`);
    return res.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Gagal mengambil data hasil"
    );
  }
};

export {
  getSamples,
  getUserSamples,
  approvisasiSamples,
  createSamples,
  getSamplesReport,
  getFilteredSamples,
  otorisasiSamples,
  addSamplesResult,
  kirimSamples,
  searchSampleByExmrn,
  getUserSamplesByDate,
  getUserSamplesReport,
  rejectSamples,
  searchSampleByMrn,
  fetchHasilByExmrn,
  fetchHasilByMrn,
  getSamplesReportByHour,
  analisGetSamples,
  getAllSamples,
  getSamplesImprovedWithAutoToday,
  searchAnggotaByNama,
  searchAnggotaByNip,
  searchAnggotaByNoAnggota,
  getAnggotaReport,
};
