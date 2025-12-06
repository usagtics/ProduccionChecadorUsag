// UBICACIÓN: src/app.js
import express from "express";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { dirname } from "path";
import cors from "cors";
import multer from "multer";

// Tus rutas
import authRoutes from "./routes/auth.routes.js";
import taskRoutes from './routes/tasks.routes.js';
import employeesRoutes from './routes/empleados.routes.js';
import tipohorariosRoutes from './routes/tipohorarios.routes.js';
import plantelesRoutes from './routes/planteles.routes.js';
import checadaRoutes from "./routes/checadas.routes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Ajuste de ruta para 'uploads' (subimos un nivel con ../ porque estamos dentro de src)
const uploadsPath = path.join(__dirname, "../uploads");

if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsPath),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// AQUÍ SE DECLARA LA APP (Solo una vez)
const app = express();

// =========================================================
// CORRECCIÓN PARA AZURE / PROXIES
// =========================================================
// Esto permite que req.ip y X-Forwarded-For contengan la IP real del cliente
// y no la IP interna del balanceador de carga de Azure.
app.set('trust proxy', true); 
// =========================================================

// --- CORS CORREGIDO ---
app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://checadorusag.com.mx",
    "http://checadorusag.com.mx",
    "https://www.checadorusag.com.mx",
    "http://www.checadorusag.com.mx"
  ],
  credentials: true
}));

app.use(morgan("dev"));
app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());

app.use("/uploads", express.static(uploadsPath));

// Rutas
app.use("/api", authRoutes);
app.use("/api", taskRoutes);
app.use("/api", employeesRoutes);
app.use("/api/tipohorarios", tipohorariosRoutes);
app.use("/api", plantelesRoutes);
app.use("/api", checadaRoutes);

app.post("/api/upload", upload.single("photo"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No se envió ningún archivo" });
  }
  res.json({ message: "Archivo subido correctamente", filename: req.file.filename });
});

// EXPORTAMOS LA APP PARA QUE LA USE index.js
export default app;