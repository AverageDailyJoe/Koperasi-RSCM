import mongoose from "mongoose";
import Sample from "../models/SampleModel.js";
import User from "../models/UserModel.js";
import Anggota from "../models/AnggotaModel.js";
import calculateSchedule from "./scheduleUtils.js";

const addAnggota = async (req, res) => {
  try {
    // Pastikan body selalu array, kalau cuma 1 objek tetap dibungkus array
    const data = Array.isArray(req.body) ? req.body : [req.body];

    const result = await Anggota.insertMany(data);

    res.status(201).json({
      message: "Anggota(s) added successfully",
      count: result.length,
      data: result,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const generateRandomNumber = () => {
  return Math.floor(1000 + Math.random() * 9000); // Generates a number between 1000 and 9999
};

// Function to generate MRN
const generateEXMRN = () => {
  const date = new Date();
  const prefix = "EX"; // Fixed prefix
  const day = String(date.getDate()).padStart(2, "0"); // Get day and pad with zero if needed
  const month = String(date.getMonth() + 1).padStart(2, "0"); // Get month (0-11) and pad with zero
  const year = date.getFullYear(); // Get full year
  const randomNumber = generateRandomNumber(); // Generate random four-digit number

  return `${prefix}${day}${month}${year}${randomNumber}`; // Return formatted MRN
};

/************************************ Get All Sample ************************************/
const getSamples = async (req, res) => {
  try {
    // Grab all the samples from DB
    const samples = await Sample.find().sort({ createdAt: "desc" });
    res.status(200).json({ samples });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getSamplesImprovedWithAutoToday = async (req, res) => {
  try {
    console.log("[DEBUG] Headers:", req.headers); // Periksa header request

    const { startDate, endDate } = req.query;

    console.log("[DEBUG] Received params:", {
      startDate,
      endDate,
    });
    debugger;

    if (startDate && endDate) {
      query.scheduledAt = {
        $gte: new Date(startDate),
        $lte: new Date(new Date(endDate).setHours(23, 59, 59, 999)),
      };
    }

    console.log("[DEBUG] Final query:", JSON.stringify(null, 2));

    const samples = await Sample.find().sort({ scheduledAt: -1 }).lean(); // Gunakan lean() untuk plain JavaScript object

    console.log("[DEBUG] Found samples count:", samples.length);
    console.log("[DEBUG] First sample (if any):", samples[0]);

    res.status(200).json({
      success: true,
      data: samples,
      count: samples.length,
    });
  } catch (error) {
    console.error("[ERROR] in getFaskesSamples:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching user's samples",
      error: error.message,
    });
  }
};

/************************************ Get User's Samples ************************************/
const getUserSamples = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const samples = await Sample.find({ user: user._id }).sort({
      createdAt: "desc",
    });

    res.status(200).json({
      samples, // Changed from userSamples to samples
      email: user.email,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/************************************ Create New Sample ************************************/
/* ORI WOY
const addSamples = async (req, res) => {
  try {
    // Grab the data from request body
    const { mrn, namaBayi, jenisKelamin, tanggalLahir, tanggalPemeriksaan, namaOrangTua, nikOrangTua, Alamat, faskes, Phone, Pemeriksaan } = req.body;

    // Validate required fields
    const requiredFields = ['namaBayi', 'mrn', 'jenisKelamin', 'tanggalLahir', 'tanggalPemeriksaan', 'namaOrangTua', 'nikOrangTua', 'Alamat', 'faskes', 'Phone', 'Pemeriksaan'];
    const missingFields = requiredFields.filter(field => !req.body[field]);
    
    if (missingFields.length > 0) {
      return res.status(400).json({ 
        error: "Pesan Server : Harap isi semua bidang",
        missingFields: missingFields.map(field => `${field} is required`)
      });
    }

    // Generate MRN
    const exmrn = generateEXMRN();
    if (!exmrn) {
      return res.status(500).json({ error: "Failed to generate EXMRN" });
    }

    // Find the authenticated user
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    if (!user.faskes) {
      return res.status(400).json({ error: "User is not associated with a healthcare facility (faskes)" });
    }

    // Create a new sample
    const sample = await Sample.create({
      user: user._id,
      faskes: user.faskes,
      namaBayi,
      exmrn,
      mrn, 
      jenisKelamin,
      tanggalLahir,
      tanggalPemeriksaan,
      namaOrangTua,
      nikOrangTua,
      Alamat,
      faskes,
      Phone,
      Pemeriksaan
    });

    res.status(201).json({ 
      success: "Pemeriksaan Berhasil Dibuat", 
      sample,
      sampleId: sample._id,
      faskes: user.faskes,
      status: "Pending"
    });

  } catch (error) {
    console.error("Error in addSamples:", error);
    
    // Handle specific error types
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        error: "Validation Error",
        details: error.message,
        fields: Object.keys(error.errors)
      });
    } else if (error.name === 'MongoError' && error.code === 11000) {
      return res.status(409).json({ 
        error: "Duplicate Key Error",
        message: "A record with this identifier already exists",
        keyValue: error.keyValue
      });
    } else if (error.name === 'CastError') {
      return res.status(400).json({ 
        error: "Invalid ID format",
        message: error.message
      });
    }

    // Generic server error for unhandled cases
    res.status(500).json({ 
      error: "Internal Server Error",
      message: "An unexpected error occurred while processing your request"
    });
  }
};
*/

const addSamples = async (req, res) => {
  try {
    const isArray = Array.isArray(req.body);
    const samplesData = isArray ? req.body : [req.body];
    // Validasi isi array tidak kosong
    if (samplesData.length === 0) {
      return res.status(400).json({ error: "Data sampel kosong." });
    }
    const requiredFields = [
      "namaBayi",
      "mrn",
      "jenisKelamin",
      "tanggalLahir",
      "tanggalPemeriksaan",
      "namaOrangTua",
      "nikOrangTua",
      "faskes",
      "Phone",
      "Pemeriksaan",
    ];
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ error: "User not found" });
    if (!user.faskes)
      return res.status(400).json({ error: "User has no faskes" });
    const samplesToInsert = [];

    for (let i = 0; i < samplesData.length; i++) {
      const sample = samplesData[i];
      const missingFields = requiredFields.filter((field) => !sample[field]);
      if (missingFields.length > 0) {
        return res.status(400).json({
          error: `Sampel index ${i} memiliki field kosong`,
          missingFields,
        });
      }
      samplesToInsert.push({
        user: user._id,
        faskes: user.faskes,
        exmrn: generateEXMRN(),
        ...sample,
      });
    }
    const insertedSamples = await Sample.insertMany(samplesToInsert);

    res.status(201).json({
      success: `${insertedSamples.length} sampel berhasil dibuat`,
      samples: insertedSamples,
    });
  } catch (error) {
    console.error("Error in addSamples:", error);

    if (error.name === "ValidationError") {
      return res
        .status(400)
        .json({ error: "Validation Error", details: error.message });
    }
    if (error.code === 11000) {
      return res.status(409).json({ error: "Duplicate EXMRN" });
    }
    res
      .status(500)
      .json({ error: "Internal Server Error", message: error.message });
  }
};

/************************************ Delete Sample ************************************/
const deleteSamples = async (req, res) => {
  // Check if the ID is valid
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: "ID tidak valid" });
  }

  try {
    // Check if the sample exists
    const sample = await Sample.findById(req.params.id); // Gunakan 'Sample' untuk model
    if (!sample) {
      return res.status(404).json({ error: "Sample tidak ditemukan" });
    }

    // Check if the user owns the sample
    const user = await User.findById(req.user._id);
    if (!sample.user.equals(user._id)) {
      return res.status(401).json({ error: "Tidak diizinkan" });
    }

    // Delete the sample
    await sample.deleteOne();
    res.status(200).json({ success: "Sample berhasil dihapus" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const kirimSamples = async (req, res) => {
  try {
    const { mrn } = req.params;
    const sentBy = req.body?.sentBy || "-";
    const hourStr = req.body?.hour; // e.g., "08:00"

    const sample = await Sample.findOne({ mrn });
    if (!sample) {
      return res.status(404).json({ error: "Sample tidak ditemukan" });
    }

    let scheduledAt;
    if (hourStr) {
      // Use today's date + 2 business days for scheduling, but with selected hour
      const businessDaysToAdd = 2;
      const isWeekend = (date) => {
        const day = date.getDay();
        return day === 0 || day === 6;
      };
      const addBusinessDays = (date, days) => {
        const result = new Date(date);
        let added = 0;
        while (added < days) {
          result.setDate(result.getDate() + 1);
          if (!isWeekend(result)) {
            added++;
          }
        }
        return result;
      };
      const now = new Date();
      const scheduleDateWIB = addBusinessDays(now, businessDaysToAdd);
      const [h, m] = hourStr.split(":").map(Number);
      // Set hour in WIB
      scheduleDateWIB.setHours(h, m, 0, 0);
      // Convert to UTC by subtracting 7 hours
      const scheduleDateUTC = new Date(
        scheduleDateWIB.getTime() - 8 * 60 * 60 * 1000
      );
      scheduledAt = scheduleDateUTC;
    } else {
      // Fallback to auto-schedule
      scheduledAt = await calculateSchedule();
    }

    sample.sentBy = sentBy;
    sample.scheduledAt = scheduledAt;
    sample.status = "Sudah dijadwalkan, menunggu sample";
    await sample.save();

    res.status(200).json({
      success: true,
      message: "Sample berhasil dikirim dan dijadwalkan",
      sample,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const otorisasiSamples = async (req, res) => {
  console.log("EXMRN parameter:", req.params.exmrn);
  console.log("req.params:", req.params);

  if (!req.params.exmrn) {
    console.log("EXMRN parameter is empty");
    return res.status(400).json({ error: "EXMRN tidak valid" });
  }

  // Extract authorizedBy from the request body
  const { authorizedBy } = req.body;

  if (!authorizedBy) {
    console.log("AuthorizedBy parameter is empty");
    return res.status(400).json({ error: "AuthorizedBy tidak valid" });
  }

  try {
    // Check if the sample exists
    console.log("Searching for sample with EXMRN:", req.params.exmrn);
    const sample = await Sample.findOne({ exmrn: req.params.exmrn });
    console.log(
      "Query:",
      Sample.findOne({ exmrn: req.params.exmrn })._conditions
    );
    console.log("Sample found:", sample);

    if (!sample) {
      console.log("Sample not found");
      return res.status(404).json({ error: "Sample tidak ditemukan" });
    }

    // Authorize sample
    console.log("Authorizing sample");
    sample.authorizedBy = authorizedBy; // Set authorizedBy to the nama value
    (sample.status = "Hasil sudah diotorisasi."), await sample.save();
    console.log("Sample authorized");
  } catch (error) {
    console.log("Error occurred:", error);
    // Handle error
    res.status(500).json({ error: error.message });
  }
};

const approvisasiSamples = async (req, res) => {
  console.log("MRN parameter:", req.params.exmrn);
  console.log("req.params:", req.params);

  if (!req.params.exmrn) {
    console.log("EXMRN parameter is empty");
    return res.status(400).json({ error: "MRN tidak valid" });
  }

  // Extract authorizedBy from the request body
  const { approvedBy } = req.body;

  if (!approvedBy) {
    console.log("AuthorizedBy parameter is empty");
    return res.status(400).json({ error: "AuthorizedBy tidak valid" });
  }

  try {
    // Check if the sample exists
    console.log("Searching for sample with MRN:", req.params.exmrn);
    const sample = await Sample.findOne({ exmrn: req.params.exmrn });
    console.log(
      "Query:",
      Sample.findOne({ exmrn: req.params.exmrn })._conditions
    );
    console.log("Sample found:", sample);

    if (!sample) {
      console.log("Sample not found");
      return res.status(404).json({ error: "Sample tidak ditemukan" });
    }

    // Authorize sample
    console.log("Approving sample");
    sample.approvedBy = approvedBy; // Set authorizedBy to the nama value
    (sample.status = "Sudah di approve, sedang dikerjakan."),
      await sample.save();
    console.log("Sample approved");

    res.status(200).json({
      message: "Sample  berhasil diapprove",
      sample,
    });
  } catch (error) {
    console.log("Error occurred:", error);
    // Handle error
    res.status(500).json({ error: error.message });
  }
};

const rejectSamples = async (req, res) => {
  console.log("MRN parameter:", req.params.exmrn);
  console.log("req.params:", req.params);

  if (!req.params.exmrn) {
    console.log("EXMRN parameter is empty");
    return res.status(400).json({ error: "MRN tidak valid" });
  }

  // Extract authorizedBy from the request body
  const { rejectedBy } = req.body;

  if (!rejectedBy) {
    console.log("AuthorizedBy parameter is empty");
    return res.status(400).json({ error: "AuthorizedBy tidak valid" });
  }

  try {
    // Check if the sample exists
    console.log("Searching for sample with MRN:", req.params.exmrn);
    const sample = await Sample.findOne({ exmrn: req.params.exmrn });
    console.log(
      "Query:",
      Sample.findOne({ exmrn: req.params.exmrn })._conditions
    );
    console.log("Sample found:", sample);

    if (!sample) {
      console.log("Sample not found");
      return res.status(404).json({ error: "Sample tidak ditemukan" });
    }

    // Reject sample
    console.log("Rejecting sample");
    sample.rejectedBy = rejectedBy; // Set authorizedBy to the nama value
    (sample.status = "Ditolak, mohon kirim ulang sampel."), await sample.save();
    console.log("Sample rejected");

    res.status(200).json({
      message: "Sample  berhasil direject",
      sample,
    });
  } catch (error) {
    console.log("Error occurred:", error);
    // Handle error
    res.status(500).json({ error: error.message });
  }
};

const scheduleSample1 = async (tanggalPemeriksaan, existingSchedules) => {
  // Konfigurasi jam kerja dan kapasitas per slot
  const workHours = [
    "07:00",
    "08:00",
    "09:00",
    "10:00",
    "11:00",
    "12:00",
    "13:00",
    "14:00",
    "15:00",
    "16:00",
  ];
  const maxCapacity = 125;

  // Tambahkan 2 hari untuk mendapatkan tanggal mulai
  let currentDate = new Date(tanggalPemeriksaan);
  currentDate.setDate(currentDate.getDate() + 2);

  // Pastikan hanya hari kerja (Senin-Jumat)
  while (currentDate.getDay() === 6 || currentDate.getDay() === 0) {
    currentDate.setDate(currentDate.getDate() + 1);
  }

  // Cari slot yang tersedia
  for (;;) {
    const formattedDate = currentDate.toISOString().split("T")[0]; // Format: YYYY-MM-DD

    for (let hour of workHours) {
      const slotKey = `${formattedDate} ${hour}`;

      // Cek jumlah sampel dalam slot ini
      const currentCount = existingSchedules[slotKey] || 0;

      if (currentCount < maxCapacity) {
        // Slot tersedia, tambahkan 1 ke slot ini
        existingSchedules[slotKey] = currentCount + 1;

        // Kembalikan tanggal dan slot yang terjadwal
        return { scheduledDate: formattedDate, scheduledTime: hour };
      }
    }

    // Jika semua slot penuh, pindah ke hari kerja berikutnya
    currentDate.setDate(currentDate.getDate() + 1);

    // Pastikan hanya hari kerja (Senin-Jumat)
    while (currentDate.getDay() === 6 || currentDate.getDay() === 0) {
      currentDate.setDate(currentDate.getDate() + 1);
    }
  }
};

/************************************ Update Sample ************************************/
const updateSamples = async (req, res) => {
  // Grab the data from request body
  const { Pemeriksaan, AsalFaskes, TanggalPemeriksaan, HasilPemeriksaan } =
    req.body;

  // Check the fields are not empty
  if (!Pemeriksaan || !AsalFaskes || !TanggalPemeriksaan || !HasilPemeriksaan) {
    return res.status(400).json({ error: "Isi Semua Bidang" });
  }

  // Check the ID is valid type
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: "ID Salah" });
  }

  // Check the Sample exists
  const sample = await Sample.findById(req.params.id);
  if (!sample) {
    return res.status(400).json({ error: "Sample not found" });
  }

  // Check the user owns the Sample
  const user = await User.findById(req.user._id);
  if (!sample.user.equals(user._id)) {
    return res.status(401).json({ error: "Not authorized" });
  }

  try {
    await sample.updateOne({
      Pemeriksaan,
      AsalFaskes,
      TanggalPemeriksaan,
      HasilPemeriksaan,
    });
    res.status(200).json({ success: "Sample was updated.", sample });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
const addSamplesResult = async (req, res) => {
  try {
    const sample = await Sample.findByIdAndUpdate(
      req.params.id,
      {
        hasilPemeriksaan: req.body.hasilPemeriksaan,
        analyzedBy: req.user._id, // From auth middleware
        status: "Menunggu otorisasi hasil.",
      },
      { new: true }
    );

    if (!sample) {
      return res.status(404).json({ error: "Sample not found" });
    }

    res.status(200).json({
      message: "Result added successfully",
      sample,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getReportSamplesWithHour = async (req, res) => {
  try {
    const { startDate, endDate, startHour, endHour } = req.query;

    // Validate dates
    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "Start date and end date are required",
      });
    }

    // Helper function to create date with time
    const createDateTime = (date, time) => {
      if (!time) return null;
      return new Date(`${date}T${time}:00.000Z`);
    };

    // Create base date range
    let startDateTime = new Date(startDate + "T00:00:00.000Z");
    let endDateTime = new Date(endDate + "T23:59:59.999Z");

    // Apply hour filters if provided
    if (startHour) {
      startDateTime = createDateTime(startDate, startHour);
    }

    if (endHour) {
      endDateTime = createDateTime(endDate, endHour);
    }

    // Handle case where startHour is provided but endHour is not
    if (startHour && !endHour) {
      endDateTime = new Date(endDate + "T23:59:59.999Z");
    }

    // Handle case where endHour is provided but startHour is not
    if (!startHour && endHour) {
      startDateTime = new Date(startDate + "T00:00:00.000Z");
    }

    // Validate that start time is not after end time
    if (startDateTime > endDateTime) {
      return res.status(400).json({
        success: false,
        message: "Waktu Mulai Tidak Bisa Lebih Besar Dari Waktu Akhir",
      });
    }

    // Create MongoDB query
    const query = {
      scheduledAt: {
        $gte: startDateTime,
        $lte: endDateTime,
      },
    };

    console.log("Query parameters:", {
      startDate,
      endDate,
      startHour,
      endHour,
    });
    console.log("Date range:", { startDateTime, endDateTime });
    console.log("MongoDB query:", JSON.stringify(query, null, 2));

    // Get samples from database
    const samples = await Sample.find(query).sort({ scheduledAt: -1 }).select({
      mrn: 1,
      exmrn: 1,
      namaBayi: 1,
      jenisKelamin: 1,
      tanggalLahir: 1,
      tanggalPemeriksaan: 1,
      namaOrangTua: 1,
      asalFaskes: 1,
      hasilPemeriksaan: 1,
      approvedBy: 1,
      rejectedBy: 1,
      authorizedBy: 1,
      sentBy: 1,
      status: 1,
      scheduledAt: 1,
    });

    res.status(200).json({
      success: true,
      data: samples,
      count: samples.length,
      filter: {
        startDate,
        endDate,
        startHour: startHour || "All hours",
        endHour: endHour || "All hours",
        dateRange: {
          from: startDateTime.toISOString(),
          to: endDateTime.toISOString(),
        },
      },
    });
  } catch (error) {
    console.error("Error in getReportSamplesWithHour:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching report data",
      error: error.message,
    });
  }
};

const getReportSamples = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    // Validate dates
    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "Start date and end date are required",
      });
    }

    // Create MongoDB query
    const query = {
      tanggalPemeriksaan: {
        $gte: new Date(startDate + "T00:00:00.000Z"),
        $lte: new Date(endDate + "T23:59:59.999Z"),
      },
    };

    // Get samples from database
    const samples = await Sample.find(query)
      .sort({ tanggalPemeriksaan: -1 })
      .select({
        mrn: 1,
        exmrn: 1,
        namaBayi: 1,
        jenisKelamin: 1,
        tanggalLahir: 1,
        tanggalPemeriksaan: 1,
        namaOrangTua: 1,
        asalFaskes: 1,
        hasilPemeriksaan: 1,
        approvedBy: 1,
        rejectedBy: 1,
        authorizedBy: 1,
        sentBy: 1,
        status: 1,
        scheduledAt: 1,
      });

    res.status(200).json({
      success: true,
      data: samples,
      count: samples.length,
    });
  } catch (error) {
    console.error("Error in getReportSamples:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching report data",
      error: error.message,
    });
  }
};

const getAnggotaReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    // Debug log: input dari request
    console.log("===== getAnggotaReport CALLED =====");
    console.log("Query Params:", req.query);
    console.log("Start Date:", startDate);
    console.log("End Date:", endDate);

    // Validate dates
    if (!startDate || !endDate) {
      console.warn("⚠️ Missing startDate or endDate!");
      return res.status(400).json({
        success: false,
        message: "Start date and end date are required",
      });
    }

    // Create MongoDB query
    const query = {
      waktuKehadiran: {
        $gte: new Date(startDate + "T00:00:00.000Z"),
        $lte: new Date(endDate + "T23:59:59.999Z"),
      },
    };

    // Debug log: query MongoDB
    console.log("MongoDB Query:", JSON.stringify(query, null, 2));

    // Get samples from database
    const anggotas = await Anggota.find(query)
      .sort({ waktuKehadiran: -1 })
      .select({
        no: 1,
        noAnggota: 1,
        nip: 1,
        namaAnggota: 1,
        tanggalLahir: 1,
        umur: 1,
        noHp: 1,
        informasi: 1,
        kehadiran: 1,
        dept: 1,
        tglMasuk: 1,
        lokasi: 1,
      });

    // Debug log: hasil query
    console.log(`✅ Found ${anggotas.length} anggota`);
    if (anggotas.length > 0) {
      console.log("Sample Data:", anggotas[0]); // tampilkan 1 contoh biar ga spam
    }

    res.status(200).json({
      success: true,
      data: anggotas,
      count: anggotas.length,
    });
  } catch (error) {
    console.error("❌ Error in getAnggotaReport:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching report data",
      error: error.message,
    });
  }
};

const getUserReportSamples = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const userId = req.user._id; // Get the current user's ID from auth middleware

    // Validate dates
    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "Start date and end date are required",
      });
    }

    // Create MongoDB query
    const query = {
      userId,
      tanggalPemeriksaan: {
        $gte: new Date(startDate + "T00:00:00.000Z"),
        $lte: new Date(endDate + "T23:59:59.999Z"),
      },
    };

    // Get samples from database
    const samples = await Sample.find(query)
      .sort({ tanggalPemeriksaan: -1 })
      .select({
        mrn: 1,
        namaBayi: 1,
        jenisKelamin: 1,
        tanggalLahir: 1,
        tanggalPemeriksaan: 1,
        namaOrangTua: 1,
        asalFaskes: 1,
        hasilPemeriksaan: 1,
        approvedBy: 1,
        rejectedBy: 1,
        authorizedBy: 1,
        sentBy: 1,
      });

    res.status(200).json({
      success: true,
      data: samples,
      count: samples.length,
    });
  } catch (error) {
    console.error("Error in getReportSamples:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching report data",
      error: error.message,
    });
  }
};

/**
 * Approves samples within the specified date range.
 *
 * This function takes a request containing a start date, end date, and approver's name,
 * validates the input, and updates the samples in the database that fall within the
 * specified date range and have not been previously approved. The approved samples are
 * marked with the provided approver's name.
 *
 * @param {Object} req - The request object, containing the request body with startDate, endDate, and approvedBy.
 * @param {Object} res - The response object used to send the HTTP response.
 *
 * @returns {Object} - A JSON response indicating the success or failure of the operation,
 *                     and the number of samples approved if successful.
 *
 * @throws {Error} - If there is an error during the process, an error message is returned in the response.
 */

const approveSamples = async (req, res) => {
  try {
    const { startDate, endDate, approvedBy } = req.body;

    // Validate inputs
    if (!startDate || !endDate || !approvedBy) {
      return res.status(400).json({
        success: false,
        message: "Start date, end date, and approver name are required.",
      });
    }

    // Query to find samples in the given range
    const query = {
      tanggalPemeriksaan: {
        $gte: new Date(startDate + "T00:00:00.000Z"),
        $lte: new Date(endDate + "T23:59:59.999Z"),
      },
      approvedBy: { $exists: false }, // Ensure only unapproved samples are processed
    };

    // Update matching samples
    const result = await Sample.updateMany(query, { $set: { approvedBy } });

    res.status(200).json({
      success: true,
      message: `${result.modifiedCount} samples approved.`,
    });
  } catch (error) {
    console.error("Error in approveSamples:", error);
    res.status(500).json({
      success: false,
      message: "Error approving samples",
      error: error.message,
    });
  }
};

/**
 * Authorizes samples within the specified date range.
 *
 * This function takes a request containing a start date, end date, and authorizer's name,
 * validates the input, and updates the samples in the database that fall within the
 * specified date range and have not been previously authorized. The authorized samples are
 * marked with the provided authorizer's name.
 *
 * @param {Object} req - The request object, containing the request body with startDate, endDate, and authorizedBy.
 * @param {Object} res - The response object used to send the HTTP response.
 *
 * @returns {Object} - A JSON response indicating the success or failure of the operation,
 *                     and the number of samples authorized if successful.
 *
 * @throws {Error} - If there is an error during the process, an error message is returned in the response.
 */
/**const authorizeSamples = async (req, res) => {
  const { authorizedBy } = req.body; // Mendapatkan authorizedBy dari request body
  const { sampleIdsampleId } = req.params;   // Mengambil sampleId dari parameter URL

  // Validasi input: pastikan authorizedBy ada dan valid
  if (!authorizedBy) {
    return res.status(400).json({ success: false, message: 'Authorized By is required' });
  }

  try {
    // Cari sampel berdasarkan sampleId
    const sample = await Sample.findById(sampleId);
    
    // Jika sampel tidak ditemukan
    if (!sample) {
      return res.status(404).json({ success: false, message: 'Sample not found' });
    }

    // Cek apakah sampel sudah diotorisasi sebelumnya
    if (sample.authorizedBy) {
      return res.status(400).json({ success: false, message: 'Sample already authorized' });
    }

    // Lakukan otorisasi dengan memperbarui kolom authorizedBy
    sample.authorizedBy = authorizedBy;

    // Simpan perubahan ke database
    await sample.save();

    // Kirimkan respons sukses
    res.status(200).json({
      success: true,
      message: 'Sample successfully authorized',
      data: sample // Kembalikan data sampel yang telah diperbarui
    });
  } catch (error) {
    // Tangani error yang terjadi
    console.error('Error authorizing sample:', error);
    res.status(500).json({ success: false, message: 'Error authorizing sample' });
  }
};**/

const updateAuthorize = async (req, res) => {
  // Grab the data from request body
  const {
    mrn,
    namaBayi,
    jenisKelamin,
    tanggalLahir,
    namaOrangTua,
    approvedBy,
    authorizedBy,
  } = req.body;

  // Check the fields are not empty
  if (
    (!mrn || !namaBayi || !jenisKelamin || !tanggalLahir || !namaOrangTua,
    !approvedBy,
    !authorizedBy)
  ) {
    return res.status(400).json({ error: "All fields are required" });
  }

  // Check the ID is valid type
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: "Incorrect ID" });
  }

  // Check the sample exists
  const sample = await Sample.findById(req.params.id);
  if (!sample) {
    return res.status(400).json({ error: "Sample not found" });
  }

  // Check the user owns the sample
  const user = await User.findById(req.user._id);
  if (!sample.user.equals(user._id)) {
    return res.status(401).json({ error: "Not authorized" });
  }

  try {
    await sample.updateOne({
      mrn,
      namaBayi,
      jenisKelamin,
      tanggalLahir,
      namaOrangTua,
      approvedBy,
      authorizedBy,
    });
    res.status(200).json({ success: "Terotorisasi.", sample });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getSampleById = async (req, res) => {
  let { id } = req.params;

  // Hapus whitespace atau newline jika ada
  id = id.trim();

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid Sample ID" });
  }

  try {
    const sample = await Sample.findById(id);
    if (!sample) {
      return res.status(404).json({ error: "Sample not found" });
    }
    res.status(200).json(sample);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Fungsi untuk penjadwalan otomatis
const scheduleSample = async (sampleId) => {
  try {
    // Ambil tanggal hari ini dan tambahkan 2 hari
    const today = new Date();
    today.setDate(today.getDate() + 2);

    // Jam kerja: 7 pagi - 4 sore
    const workingHours = [
      "07:00-08:00",
      "08:00-09:00",
      "09:00-10:00",
      "10:00-11:00",
      "11:00-12:00",
      "13:00-14:00",
      "14:00-15:00",
      "15:00-16:00",
    ];

    // Iterasi hari hingga menemukan slot kosong
    let scheduledDate = today;
    let scheduledSlot = null;

    while (!scheduledSlot) {
      for (let slot of workingHours) {
        const [startTime, endTime] = slot.split("-");
        const start = new Date(scheduledDate);
        const end = new Date(scheduledDate);

        start.setHours(...startTime.split(":").map(Number));
        end.setHours(...endTime.split(":").map(Number));

        // Hitung jumlah sampel yang sudah terjadwal di slot tersebut
        const sampleCount = await Sample.countDocuments({
          scheduledDate: scheduledDate.toISOString().split("T")[0],
          scheduledSlot: slot,
        });

        if (sampleCount < 125) {
          scheduledSlot = slot;

          // Update database dengan jadwal
          await Sample.findByIdAndUpdate(sampleId, {
            scheduledDate: scheduledDate.toISOString().split("T")[0],
            scheduledSlot: slot,
          });
          break;
        }
      }

      // Jika semua slot penuh, pindah ke hari berikutnya
      if (!scheduledSlot) {
        scheduledDate.setDate(scheduledDate.getDate() + 1);
      }
    }

    console.log(
      `Sample ${sampleId} scheduled on ${scheduledDate} at ${scheduledSlot}`
    );
  } catch (error) {
    console.error("Error scheduling sample:", error);
  }
};

const getSampleByExmrn = async (req, res) => {
  try {
    const sample = await Sample.findOne({ exmrn: req.params.exmrn }).populate(
      "user",
      "faskes"
    );
    if (!sample) {
      return res.status(404).json({ message: "Sample not found" });
    }
    res.status(200).json(sample);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const getSampleByMrn = async (req, res) => {
  try {
    const sample = await Sample.findOne({ mrn: req.params.mrn }).populate(
      "user",
      "faskes"
    );
    if (!sample) {
      return res.status(404).json({ message: "Sample not found" });
    }
    res.status(200).json(sample);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Backend controller (Node.js/Express)
const getUserSamplesByDate = async (req, res) => {
  try {
    const samples = await Sample.find({
      user: req.query.userId, // Filter by user ID
      tanggalPemeriksaan: {
        $gte: new Date(req.query.startDate),
        $lte: new Date(req.query.endDate),
      },
    });

    res.status(200).json({ success: true, data: samples });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const getFaskesSamples = async (req, res) => {
  try {
    console.log("[DEBUG] Headers:", req.headers);
    console.log("[DEBUG] User from auth:", req.user);

    const { faskes, startDate, endDate } = req.query;
    const userId = req.user._id;

    // Validasi parameter wajib
    if (!faskes) {
      return res.status(400).json({
        success: false,
        message: "Faskes parameter is required",
      });
    }

    // Decode faskes dengan error handling
    let decodedFaskes;
    try {
      decodedFaskes = decodeURIComponent(faskes);
    } catch (e) {
      console.error("[ERROR] Failed to decode faskes:", faskes, e);
      return res.status(400).json({
        success: false,
        message: "Invalid faskes parameter",
      });
    }

    console.log("[DEBUG] Decoded faskes:", decodedFaskes);

    // Bangun query
    const query = { user: userId, faskes: decodedFaskes };

    // Handle date range jika ada
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);

      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid date format. Use YYYY-MM-DD",
        });
      }

      query.tanggalPemeriksaan = {
        $gte: start,
        $lte: new Date(new Date(end).setHours(23, 59, 59, 999)),
      };
    }

    console.log("[DEBUG] Final query:", JSON.stringify(query, null, 2));

    // Eksekusi query
    const samples = await Sample.find(query)
      .sort({ tanggalPemeriksaan: -1 })
      .lean();

    console.log("[DEBUG] Found samples count:", samples.length);
    if (samples.length > 0) {
      console.log("[DEBUG] First sample:", samples[0]);
    }

    // Response
    res.status(200).json({
      success: true,
      data: samples,
      count: samples.length,
      // Opsional: tambahkan pagination info jika dibutuhkan
      // page,
      // totalPages: Math.ceil(total / limit),
      // totalCount: total
    });
  } catch (error) {
    console.error("[ERROR] in getFaskesSamples:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};
// Backend Controller
const getAllSamples = async (req, res) => {
  try {
    console.log("[DEBUG] Headers:", req.headers);
    console.log("[DEBUG] User from auth:", req.user);

    const { startDate, endDate, hasilPemeriksaan } = req.query;

    console.log("[DEBUG] Received params:", {
      startDate,
      endDate,
      hasilPemeriksaan,
    });

    const query = {};

    // Filter berdasarkan tanggal pemeriksaan
    if (startDate && endDate) {
      query.scheduledAt = {
        $gte: new Date(startDate),
        $lte: new Date(new Date(endDate).setHours(23, 59, 59, 999)),
      };
    }

    // Filter berdasarkan hasil pemeriksaan
    if (hasilPemeriksaan) {
      query.hasilPemeriksaan = {
        $regex: hasilPemeriksaan,
        $options: "i", // case insensitive
      };
    }

    console.log("[DEBUG] Final query:", JSON.stringify(query, null, 2));

    const samples = await Sample.find(query)
      .sort({ tanggalPemeriksaan: -1 })
      .lean();

    console.log("[DEBUG] Found samples count:", samples.length);
    console.log("[DEBUG] First sample (if any):", samples[0]);

    res.status(200).json({
      success: true,
      data: samples,
      count: samples.length,
    });
  } catch (error) {
    console.error("[ERROR] in getAllSamples:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching samples",
      error: error.message,
    });
  }
};

const updateHasilPemeriksaan = async (req, res) => {
  try {
    console.log("[DEBUG] Headers:", req.headers);
    console.log("[DEBUG] User from auth:", req.user);

    const { exmrn } = req.params;
    const { hasilPemeriksaan } = req.body;

    console.log("[DEBUG] Received params:", {
      exmrn,
      hasilPemeriksaan,
    });

    if (!exmrn || !hasilPemeriksaan) {
      return res.status(400).json({
        success: false,
        message: "EXMRN dan hasil pemeriksaan harus diisi",
      });
    }
    const query = {
      status: {
        $in: [
          "Menunggu otorisasi hasil.", // ← TAMBAHKAN INI
        ],
      },
    };

    const sample = await Sample.findOne({ exmrn: exmrn });

    if (!sample) {
      return res.status(404).json({
        success: false,
        message: "Sample tidak ditemukan",
      });
    }

    sample.hasilPemeriksaan = hasilPemeriksaan;
    sample.status = "Menunggu otorisasi hasil."; // atau "Hasil sudah diotorisasi."
    sample.waktuKehadiran = new Date();

    await sample.save();

    const updatedSample = sample.toObject();

    if (!updatedSample) {
      return res.status(404).json({
        success: false,
        message: "Sample tidak ditemukan",
      });
    }

    console.log("[DEBUG] Updated sample:", updatedSample);

    res.status(200).json({
      success: true,
      data: updatedSample,
      message: "Hasil pemeriksaan berhasil diupdate",
    });
  } catch (error) {
    console.error("[ERROR] in updateHasilPemeriksaan:", error);
    res.status(500).json({
      success: false,
      message: "Error updating hasil pemeriksaan",
      error: error.message,
    });
  }
};

/*const getDashboardStats = async (req, res) => {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);
    const totalScheduled = await Sample.countDocuments({ status: 'scheduled' });
    const totalApproved = await Sample.countDocuments({ status: 'approved' });
    const totalRejected = await Sample.countDocuments({ status: 'rejected' });
    const totalFilled = await Sample.countDocuments({ hasil: { $ne: null } });
    const totalAwaiting = await Sample.countDocuments({ status: 'approved', authorized: false });
    res.json({
      scheduled: totalScheduled,
      approved: totalApproved,
      rejected: totalRejected,
      filled: totalFilled,
      awaitingAuthorization: totalAwaiting,
    });

    const [scheduledToday, approved, rejected, withResults, awaitingAuthorization] = await Promise.all([
      Sample.countDocuments({
        scheduledAt: { $gte: todayStart, $lte: todayEnd }
      }),
      Sample.countDocuments({ status: /approve/i }),
      Sample.countDocuments({ status: /ditolak/i }),
      Sample.countDocuments({ hasilPemeriksaan: { $exists: true, $ne: null } }),
      Sample.countDocuments({ status: /menunggu otorisasi/i })
    ]);

    if (error) {
      res.status(400).json({ message: "error msg" });
      return; // <== penting
    }

    res.json({
      scheduledToday,
      approved,
      rejected,
      withResults,
      awaitingAuthorization
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error);
    res.status(500).json({ error: 'Gagal mengambil data statistik' });
    
  }  
  
}; */

const getSampleStatsByDate = async (req, res) => {
  try {
    const { start, end } = req.query;

    const startDate = new Date(start);
    const endDate = new Date(end);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return res.status(400).json({ message: "Tanggal tidak valid" });
    }

    const total = await Sample.countDocuments({
      createdAt: { $gte: startDate, $lte: endDate },
    });

    res.json({ total });
  } catch (error) {
    console.error("Error getting stats:", error);
    if (!res.headersSent) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  }
};

/*const analisGetSamples = async (req, res) => { // <-- Penting: gunakan 'export const' di sini
  try {
    console.log("[BACKEND] analisGetSamples called.");
    console.log("[BACKEND] Request Query:", req.query);

    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      console.log("[BACKEND] Error: Start date and end date are required.");
      return res.status(400).json({
        success: false,
        message: "Start date and end date are required",
      });
    }

    const query = {
      tanggalPemeriksaan: {
        $gte: new Date(startDate + "T00:00:00.000Z"),
        $lte: new Date(endDate + "T23:59:59.999Z"),
      },
    };

    console.log("[BACKEND] MongoDB Query:", JSON.stringify(query, null, 2));

    const samples = await Sample.find(query)
      .sort({ tanggalPemeriksaan: -1 })
      .select({
        mrn: 1,
        exmrn: 1,
        namaBayi: 1,
        jenisKelamin: 1,
        tanggalLahir: 1,
        tanggalPemeriksaan: 1,
        namaOrangTua: 1,
        asalFaskes: 1,
        hasilPemeriksaan: 1,
        approvedBy: 1,
        rejectedBy: 1,
        authorizedBy: 1,
        sentBy: 1,
        status: 1,
        scheduledAt: 1,
      })
      .lean();

    console.log(`[BACKEND] Found ${samples.length} samples.`);

    res.status(200).json({
      success: true,
      data: samples,
      count: samples.length,
    });
  } catch (error) {
    console.error("[BACKEND] Error in analisGetSamples:", error.message);
    res.status(500).json({
      success: false,
      message: "Error fetching report data",
      error: error.message,
    });
  }
};*/

const getSampleStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    // Validate dates
    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "Start date and end date are required",
      });
    }

    const dateFilter = {
      $or: [
        { scheduledAt: { $gte: new Date(startDate), $lte: new Date(endDate) } },
        { waktuKehadiran: { $gte: new Date(startDate), $lte: new Date(endDate) } },
      ],
    };

    // Get all counts in parallel
    const [
      authorized,
      approved,
      processing,
      awaitingAuth,
      rejected,
      scheduled,
    ] = await Promise.all([
      Sample.countDocuments({
        ...dateFilter,
        status: "Hasil sudah diotorisasi",
      }),
      Sample.countDocuments({
        ...dateFilter,
        status: "Sudah di approve, sedang dikerjakan.",
      }),
      Sample.countDocuments({ ...dateFilter, status: "Sedang dikerjakan" }),
      Sample.countDocuments({
        ...dateFilter,
        status: "Menunggu otorisasi hasil.",
      }),
      Sample.countDocuments({
        ...dateFilter,
        status: "Ditolak, mohon kirim ulang sampel.",
      }),
      Sample.countDocuments({
        scheduledAt: {
          $gte: new Date(startDate),
          $lte: new Date(endDate),
        },
      }),
    ]);

    // Get daily breakdown for chart
    const dailyStats = await Sample.aggregate([
      {
        $match: {
          $or: [
            {
              scheduledAt: {
                $gte: new Date(startDate),
                $lte: new Date(endDate),
              },
            },
            {
              waktuKehadiran: { $gte: new Date(startDate), $lte: new Date(endDate) },
            },
          ],
        },
      },
      {
        $project: {
          date: {
            $dateToString: { format: "%Y-%m-%d", date: "$scheduledAt" },
          },
          status: 1,
        },
      },
      {
        $group: {
          _id: "$date",
          total: { $sum: 1 },
          authorized: {
            $sum: {
              $cond: [{ $eq: ["$status", "Hasil sudah diotorisasi"] }, 1, 0],
            },
          },
          approved: {
            $sum: {
              $cond: [
                { $eq: ["$status", "Sudah di approve, sedang dikerjakan."] },
                1,
                0,
              ],
            },
          },
          // Add other statuses similarly
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        counts: {
          authorized,
          approved,
          processing,
          awaitingAuth,
          rejected,
          scheduled,
        },
        dailyStats,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching sample stats",
      error: error.message,
    });
  }
};

const searchAnggotaByNama = async (req, res) => {
  try {
    const keyword = req.query.nama || ""; // ambil dari query string ?nama=Budi

    const anggota = await Anggota.find({
      namaAnggota: { $regex: keyword, $options: "i" }, // i = case-insensitive
    })
      .populate("user", "lokasi")
      .limit(100); // batasi max 100 hasil untuk dropdown

    if (!anggota.length) {
      return res.status(404).json({ message: "Anggota Tidak Ditemukan" });
    }

    res.status(200).json(anggota);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const searchAnggotaByNip = async (req, res) => {
  try {
    const keyword = req.query.nip || ""; // ambil dari query string ?nip=199...

    const anggota = await Anggota.find({
      nip: { $regex: keyword, $options: "i" }, // i = case-insensitive
    })
      .populate("user", "lokasi")
      .limit(100); // batasi max 100 hasil untuk dropdown

    if (!anggota.length) {
      return res.status(404).json({ message: "Anggota Tidak Ditemukan" });
    }

    res.status(200).json(anggota);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const updateKehadiran = async (req, res) => {
  try {
    const { nip } = req.params; // ambil nip dari URL
    const { lokasi } = req.body; // ambil lokasi dari frontend
    const userId = req.user ? req.user.id : null;

    // Cari berdasarkan nip, bukan _id
    const anggota = await Anggota.findOneAndUpdate(
      { nip }, // filter by nip
      {
        kehadiran: "HADIR",
        lokasi,
        waktuKehadiran: new Date(),
        updatedBy: userId,
      },
      { new: true }
    );

    if (!anggota) {
      return res.status(404).json({
        success: false,
        message: "Anggota tidak ditemukan",
      });
    }

    res.status(200).json({
      success: true,
      message: "Kehadiran berhasil diupdate",
      data: anggota,
    });
  } catch (error) {
    console.error("Error updating kehadiran:", error);
    res.status(500).json({
      success: false,
      message: "Gagal mengupdate kehadiran",
      error: error.message,
    });
  }
};

export {
  searchAnggotaByNip,
  searchAnggotaByNama,
  getSamples,
  getUserSamples,
  addSamples,
  deleteSamples,
  updateSamples,
  otorisasiSamples,
  addSamplesResult,
  generateEXMRN,
  generateRandomNumber,
  scheduleSample1,
  getReportSamples,
  approveSamples,
  updateAuthorize,
  getSampleById,
  scheduleSample,
  approvisasiSamples,
  kirimSamples,
  getSampleByExmrn,
  getUserSamplesByDate,
  getUserReportSamples,
  rejectSamples,
  getSampleByMrn,
  getFaskesSamples,
  getSampleStatsByDate,
  getSampleStats,
  getReportSamplesWithHour,
  getSamplesImprovedWithAutoToday,
  getAllSamples,
  updateHasilPemeriksaan,
  addAnggota,
  updateKehadiran,
  getAnggotaReport,
  //analisGetSamples,
};