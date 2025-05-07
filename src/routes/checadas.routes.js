// routes/checadas.routes.js
import express from "express";
import { registrarChecada, listarChecadas } from "../controllers/checadas.controller.js"; 

const router = express.Router();

router.post("/checadas", registrarChecada);
router.get("/checadas/:id", listarChecadas);  


export default router;
