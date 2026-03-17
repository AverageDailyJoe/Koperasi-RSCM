import express from "express";
import auth from "../middlewares/auth.js";
import { otorisasiSamples } from '../controllers/samplesController.js';

const router = express.Router();

// Rute PUT untuk otorisasi sampel
router.put('/:exmrn/authorize', auth, otorisasiSamples);

export { router as authorizeRoutes };
