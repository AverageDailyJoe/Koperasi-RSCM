import mongoose from "mongoose";

const ScheduleSchema = new mongoose.Schema({
  tanggal: { type: String, required: true }, // YYYY-MM-DD
  jam: { type: String, required: true }, // 07:00-08:00
  kapasitas: { type: Number, default: 125 },
  sampel_terisi: { type: Number, default: 0 },
});

export default mongoose.model("Schedule", ScheduleSchema);
