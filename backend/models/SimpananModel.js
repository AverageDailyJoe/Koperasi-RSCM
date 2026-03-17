import mongoose from "mongoose";

const simpananSchema = new mongoose.Schema(
  {
    noAnggota: {
      type: String,
      required: true,
      unique: false,
    },
    saldoPokok: { type: Number, default: 0 },
    saldoWajib: { type: Number, default: 0 },
    saldoSukarela: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Virtual: saldo total
simpananSchema.virtual("saldoTotal").get(function () {
  return this.saldoPokok + this.saldoWajib + this.saldoSukarela;
});

simpananSchema.set("toJSON", { virtuals: true });

export default mongoose.model("Simpanan", simpananSchema);
  