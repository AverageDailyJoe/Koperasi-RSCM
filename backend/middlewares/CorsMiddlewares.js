import cors from "cors";
// Daftar origin yang diizinkan — tambahkan URL production kalau sudah deploy
const allowedOrigins = [
  "http://localhost:5173", // Vite default
  "http://localhost:3000", // CRA / port lain
  "http://localhost:4000", // kalau frontend juga di 4000 (tidak lazim, tapi aman)
  process.env.CLIENT_URL,  // tambahkan di .env untuk production
].filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    // Izinkan request tanpa origin (Postman, curl, mobile app)
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS: origin ${origin} tidak diizinkan`));
    }
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true, // izinkan cookie / auth header
};

export { corsOptions };