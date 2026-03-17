import mongoose from "mongoose";

// ── Schema Pinjaman ───────────────────────────────────────────────────────────
const pinjamanSchema = new mongoose.Schema(
  {
    noAnggota: { type: String, required: true },
    noPinjaman: { type: String, unique: true },
    jumlah: {
      type: Number,
      required: true,
      min: [100000, "Jumlah pinjaman minimal Rp 100.000"],
    },
    tenor: { type: Number, required: true, enum: [6, 10, 12, 24] },
    bungaPerBulan: { type: Number, required: true, default: 1 }, // % per bulan
    tujuan: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Menunggu Persetujuan", "Disetujui", "Ditolak", "Lunas"],
      default: "Menunggu Persetujuan",
    },
    tanggalDisetujui: { type: Date },
    disetujuiOleh: { type: String, default: "" },
    catatanAdmin: { type: String, default: "" },

    // Dihitung otomatis saat disetujui
    cicilanPerBulan: { type: Number, default: 0 },
    totalBunga: { type: Number, default: 0 },
    totalTagihan: { type: Number, default: 0 },
    jumlahCicilanLunas: { type: Number, default: 0 },
    sisaPokok: { type: Number, default: 0 },
  },
  { timestamps: true },
);

// Auto-generate noPinjaman
pinjamanSchema.pre("save", async function (next) {
  if (!this.noPinjaman) {
    const count = await mongoose.model("Pinjaman").countDocuments();
    const urut = String(count + 1).padStart(4, "0");
    const tahun = new Date().getFullYear();
    this.noPinjaman = `PNJ-${tahun}-${urut}`;
  }
  next();
});
export default mongoose.model("Pinjaman", pinjamanSchema);
