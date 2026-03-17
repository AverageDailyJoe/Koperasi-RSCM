import mongoose from "mongoose";

// Creating post schema using Mongoose Schema class
const OrderSchema = new mongoose.Schema(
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
    jenisKelamin: {
      type: String,
      enum: ["Laki-laki", "Perempuan"],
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

OrderSchema.index({ scheduledAt: 1 });

// Creating a model from schema
const Order = mongoose.model("Sample", OrderSchema);

export default Order;
