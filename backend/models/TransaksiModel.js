import mongoose from "mongoose";

const transaksiSchema = new mongoose.Schema(
  {
    noAnggota: {
      type: String,
      required: true,
    },
    tipe: {
      type: String,
      enum: ["setor", "tarik"],
      required: true,
    },
    jenis: {
      type: String,
      enum: ["Pokok", "Wajib", "Sukarela"],
      required: true,
    },
    jumlah: {
      type: Number,
      required: true,
      min: [1000, "Jumlah minimal Rp 1.000"],
    },
    saldo: {
      type: Number,
      required: true,
    },
    keterangan: {
      type: String,
      default: "",
    },
    tanggal: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Transaksi", transaksiSchema);
