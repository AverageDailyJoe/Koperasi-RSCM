import express from "express";
import auth from "../middlewares/auth.js";
import { approvisasiSamples, rejectSamples } from '../controllers/samplesController.js';

const router = express.Router();

// Rute PUT untuk otorisasi sampel
router.put('/:exmrn/approve', approvisasiSamples);

router.put('/:exmrn/reject', rejectSamples);

export { router as approveRoutes };
