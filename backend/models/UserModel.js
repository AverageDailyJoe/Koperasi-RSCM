import mongoose from "mongoose";

// Creating post schema using Mongoose Schema class
const UserSchema = new mongoose.Schema(
  {
    nama: {
      type: String,
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
    lokasi: {
      type: String,
      required: false,
    },
    username: {
      type: String,
      required: false,
    },
    noAnggota: {
      type: String,
      required: false,
    },
    role: {
      type: String,
      required: true,
    }
  },
  { timestamps: true }
);

// Creating a model from schema
const User = mongoose.model("User", UserSchema);

export default User;
