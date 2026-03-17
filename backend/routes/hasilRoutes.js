import express from "express";
import { getHasilByExmrn, getHasilByMrn } from "../controllers/resultController.js";

const router = express.Router();

router.get('/hasilexmrn/:exmrn', getHasilByExmrn) ;

router.get('/hasilmrn/:mrn', getHasilByMrn) ;

export {router as hasilRoutes}