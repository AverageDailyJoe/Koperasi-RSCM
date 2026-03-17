import express from "express";
import auth from "../middlewares/auth.js";
import { searchAnggotaByNama, searchAnggotaByNip, addAnggota, updateKehadiran, getAnggotaReport } from "../controllers/samplesController.js";

const router = express.Router();

router.get("/search/nama", auth, searchAnggotaByNama);

router.get("/search/nip", auth, searchAnggotaByNip);

router.post("/add-anggota", auth, addAnggota);

router.put('/:nip/kehadiran', updateKehadiran);

router.get('/report', getAnggotaReport)

export { router as anggotaRoutes };