import mongoose from "mongoose";

const cicilanSchema = new mongoose.Schema(
  {
    pinjamanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pinjaman",
      required: true,
    },
    noAnggota: { type: String, required: true },
    ke: { type: Number, required: true },
    jumlahPokok: { type: Number, required: true },
    jumlahBunga: { type: Number, required: true },
    jumlahTotal: { type: Number, required: true },
    tanggalBayar: { type: Date, default: Date.now },
    keterangan: { type: String, default: "" },
    dicatatOleh: { type: String, default: "" },
  },
  { timestamps: true },
);
export default mongoose.model("Cicilan", cicilanSchema);
