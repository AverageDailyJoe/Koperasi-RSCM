import express from "express";
import mongoose from "mongoose";
import "dotenv/config.js";
import { sampleRoutes } from "./routes/samplesRoutes.js";
import { usersRoutes } from "./routes/usersRoutes.js";

import http from "http";
import { reportRoutes } from "./routes/reportRoutes.js";
import { approveRoutes } from "./routes/approveRoutes.js";
import { authorizeRoutes } from "./routes/authorizeRoutes.js";
import { sendRoutes } from "./routes/sendRoutes.js";
import { hasilRoutes } from "./routes/hasilRoutes.js";
import { anggotaRoutes } from "./routes/anggotaRoutes.js";
import { pinjamanRoutes } from "./routes/pinjamanRoutes.js";
import listEndpoints from "express-list-endpoints";
import { simpananRoutes } from "./routes/simpananRoutes.js";
import { corsOptions } from "./middlewares/CorsMiddlewares.js";
import cors from "cors";

const corsMiddleware = cors(corsOptions);

// CORS Middleware
// Initializing Express app
const app = express();
app.use(corsMiddleware); // ← harus baris pertama

// Middleware to receive JSON
app.use(express.json());

// Adding the API end-points and the route handlers
app.use("/api/samples", sampleRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/report", reportRoutes);
app.use("/api/samples", authorizeRoutes);
app.use("/api/samples", approveRoutes);
app.use("/api/samples", sendRoutes);
app.use("/api/hasil", hasilRoutes);
app.use("/api/anggota", anggotaRoutes);
app.use("/api/simpanan", simpananRoutes);
app.use("/api/pinjaman", pinjamanRoutes);
// Connecting to MongoDB using Mongoose
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected");
    const PORT = 4000;
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Backend running on ${PORT}`); // Ganti dengan IP Lokal Server.
    });   // Jangan lupa untuk mengganti IP yang ada di seluruh project (frontend & backend) dengan IP lokal server yang benar, agar bisa diakses dari perangkat lain di jaringan yang sama. Contoh: http://

  })
  .catch((err) => console.log("Mongo error:", err));

