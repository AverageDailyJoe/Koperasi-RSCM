import express from "express";
import {
  getSamples,
  getUserSamples,
  addSamples,
  deleteSamples,
  updateSamples,
  addSamplesResult,
  scheduleSample,
  getSampleByExmrn,
  getSampleByMrn,
  getFaskesSamples,
  getSampleStatsByDate,
  getSampleStats,
  getSamplesImprovedWithAutoToday,
  getAllSamples,
  updateHasilPemeriksaan,
  //analisGetSamples

} from "../controllers/samplesController.js";
import auth from "../middlewares/auth.js";
import { newScheduleSamples } from "../controllers/newSchedule.js";

// Creating an instance of Express router
const router = express.Router();

// Get all sample route
router.get("/", getSamples);

// Get user's sample route
router.get("/user", auth, getUserSamples);

// Add new sample route
router.post("/", auth, addSamples);

// Search Route

router.get('/search/:exmrn', auth, getSampleByExmrn);

router.get('/search/mrn/:mrn', auth, getSampleByMrn);

router.get('/all-samples', auth, getAllSamples);

router.put('/update-hasil/:exmrn', auth, updateHasilPemeriksaan);

// Delete sample route
router.delete("/:id", auth, deleteSamples);

// Update sample route
router.put("/:id", auth, updateSamples);

router.get("/get-samples-improved", auth, getSamplesImprovedWithAutoToday);

// Faskes sample route
router.get("/facility-samples", auth, getFaskesSamples);

// Authorize sample route
router.patch('/:id/result', auth, addSamplesResult); // Specific result endpoint

router.post("/oldSchedule", auth, scheduleSample);

router.post("/schedule", auth, newScheduleSamples)

/*router.get("/sample-dashboard", auth, getDashboardStats); */

router.get("/stats-samplebydate", auth, getSampleStatsByDate);

//router.get("/analis-samples"), analisGetSamples

router.get("/stats", getSampleStats)

export { router as sampleRoutes };