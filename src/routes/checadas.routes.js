// routes/checadas.routes.js
import express from "express";
import { registrarChecada, listarChecadas, generarReporteChecadas  } from "../controllers/checadas.controller.js"; 

const router = express.Router();

router.post("/checadas", registrarChecada);
router.get("/checadas/:id", listarChecadas);  
router.get('/reporte', generarReporteChecadas);



export default router;
