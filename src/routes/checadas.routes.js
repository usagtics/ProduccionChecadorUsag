import express from "express";
import multer from "multer";
import path from "path";
    obtenerEstadisticasHoy 
    obtenerEstadisticasHoy 
import { registrarChecada, listarChecadas, generarReporteChecadas, obtenerEstadisticasHoy} from "../controllers/checadas.controller.js";

const router = express.Router();

// Configuración de multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// Registrar checada con foto
router.post("/checadas", upload.single("foto"), registrarChecada);
router.get("/checadas/stats", obtenerEstadisticasHoy);


router.get("/checadas/:id", listarChecadas);
router.get("/reporte", generarReporteChecadas);

export default router;
