import express from 'express';
import { getReportSamples, getUserReportSamples, getUserSamplesByDate, getReportSamplesWithHour } from '../controllers/samplesController.js';
// Creating an instance of Express router
const router = express.Router();

router.get("/", getReportSamples); // Add this new route

router.get("/samplebyhour", getReportSamplesWithHour)

router.get("/user", getUserReportSamples )

router.get("/userdate", getUserSamplesByDate )

export { router as reportRoutes }; 