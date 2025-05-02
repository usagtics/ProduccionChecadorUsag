// routes/checadas.routes.js
import express from "express";
import { registrarChecada, listarChecadas } from "../controllers/checadas.controller.js"; // Asegúrate de que ambos estén correctamente importados

const router = express.Router();

router.post("/checadas", registrarChecada);
router.get("/checadas/:id", listarChecadas);  // Nuevo endpoint para obtener checadas por empleado

export default router;
