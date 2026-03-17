import mongoose from "mongoose";

// Creating post schema using Mongoose Schema class
const AnggotaSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: false,
      ref: "User",
    },
    no: {
      type: String,
      required: true,
      unique: false,
    },
    noAnggota: {
      type: String,
      required: true,
      unique: false,
    },
    nip: {
      type: String,
      required: true,
    },
    namaAnggota: {
      type: String,
      required: true,
    },
    tgl: {
      type: String,
      required: false,
    },
    bln : {
      type: String,
      required: false,
    },
    thn: {
      type: String,
      required: false,
    },
    tanggalLahir: {
      type: String,
      required: false,
    },
    umur: {
      type: String,
      required: false,
    },
    informasi: {
      type: String,
      required: true,
    },
    noHp: {
      type: String,
      required: false,
    },
    kehadiran: {
      type: String,
      required: false,
    },
    dept: {
      type: String,
      required: false,
    },
    lokasi: {
      type: String,
      required: false,
    },
    tglMasuk: {
      type:Date,
      required: false,
    },
    waktuKehadiran:{
      type:Date,
      required: false,
    }
  },
  { timestamps: true }
);

AnggotaSchema.index({ scheduledAt: 1 });

// Creating a model from schema
const Anggota = mongoose.model("Anggota", AnggotaSchema);

export default Anggota;