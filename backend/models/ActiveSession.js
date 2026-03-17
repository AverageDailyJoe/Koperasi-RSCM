// models/ActiveSession.js
import mongoose from "mongoose";

const activeSessionSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  statusLogin: { type: Boolean, default: false },
  waktuLogin: { type: Date, default: Date.now },
});

export default mongoose.model("ActiveSession", activeSessionSchema);
