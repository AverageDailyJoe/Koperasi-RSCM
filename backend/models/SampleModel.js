import mongoose from "mongoose";

// Creating post schema using Mongoose Schema class
const SampleSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    mrn: {
      type: String,
      required: true,
      unique: false,
    },
    exmrn: {
      type: String,
      required: true,
    },
    namaBayi: {
      type: String,
      required: true,
    },
    tanggalLahir: {
      type: Date,
      required: true,
    },
    tanggalPemeriksaan: {
      type: Date,
      required: true,
    },
    jenisKelamin: {
      type: String,
      enum: ["Laki-laki", "Perempuan"],
      required: true,
    },
    namaOrangTua: {
      type: String,
      required: true,
    },
    Phone: {
      type: String,
      required: true,
    },
    faskes: {
      type: String,
      required: false,
    },
    Pemeriksaan: {
      type: String,
      required: true,
    },
    hasilPemeriksaan: {
      type: String,
      required: false,
    },
    scheduledAt: {
      type: Date,
      required: false,
    },
    scheduledSlot: {
      type: String,
      required: false,
    },
    authorizedBy: {
      type: String,
      required: false,
    },
    approvedBy: {
      type: String,
      required: false,
    },
    rejectedBy: {
      type: String,
      required: false,
    },
    sentBy: {
      type: String,
      required: false,
    },
    sentAt: {
      type: Date,
      required: false,
    },
    status: {
      type: String,
      enum: ["Sudah dijadwalkan, menunggu sample", "Sudah dikirim, menunggu tiba di laboratorium.", "Sudah di approve, sedang dikerjakan.", "Menunggu otorisasi hasil.", "Ditolak, mohon kirim ulang sampel.", "scheduled", "Pending", "Hasil sudah diotorisasi."],
      default: "Pending",
      required: false,
    },
  },
  { timestamps: true }
);

SampleSchema.index({ scheduledAt: 1 });

// Creating a model from schema
const Sample = mongoose.model("Sample", SampleSchema);

export default Sample;
