import express from "express";
import auth from "../middlewares/auth.js";
import { kirimSamples } from '../controllers/samplesController.js';

const router = express.Router();

// Rute PUT untuk otorisasi sampel
router.put('/:mrn/send', auth, kirimSamples);

export { router as sendRoutes };
