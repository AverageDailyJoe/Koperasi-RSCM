import mongoose from "mongoose";

// Creating post schema using Mongoose Schema class
const PatientSchema = new mongoose.Schema(
  {
    faskes: {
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
    Jaminan: {
      type: String,
      enum: ["JKN", "Pribadi"],
      required: true,
    },
  },
  { timestamps: true }
);

PatientSchema.index({ scheduledAt: 1 });

// Creating a model from schema
const Patient = mongoose.model("Sample", PatientSchema);

export default Patient;
