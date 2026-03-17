import express from "express";
import {
  getSimpanan,
  getRiwayat,
  setorSimpanan,
  tarikSimpanan,
} from "../controllers/simpananController.js";
const router = express.Router();

router.get("/:noAnggota", getSimpanan);
router.get("/:noAnggota/riwayat",getRiwayat);
router.post("/:noAnggota/setor", setorSimpanan);
router.post("/:noAnggota/tarik", tarikSimpanan);

export { router as simpananRoutes };