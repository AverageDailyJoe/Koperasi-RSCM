import express from "express";
import {
  getPinjamanAnggota,
  getDetailPinjaman,
  ajukanPinjaman,
  updateStatusPinjaman,
  bayarCicilan,
  getAllPinjaman,
} from "../controllers/pinjamanController.js";

const router = express.Router();

// Admin
router.get("/admin/semua", getAllPinjaman);
router.patch("/:pinjamanId/status", updateStatusPinjaman);

// Anggota
router.get("/:noAnggota", getPinjamanAnggota);
router.post("/:noAnggota/ajukan", ajukanPinjaman);

// Detail + cicilan
router.get("/detail/:pinjamanId", getDetailPinjaman);
router.post("/:pinjamanId/bayar", bayarCicilan);

export { router as pinjamanRoutes };
