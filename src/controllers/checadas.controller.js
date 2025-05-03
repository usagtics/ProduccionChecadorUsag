import { Checada } from "../models/checadas.model.js";  
import Plantel from "../models/planteles.model.js";
import { getDistance } from "geolib";
import dayjs from "dayjs";

export const registrarChecada = async (req, res) => {
  try {
    const { latitud, longitud, plantelId } = req.body;
    const empleadoId = req.user.id;

    if (req.user.role !== "employee") {
      return res.status(403).json({ message: "Solo los empleados pueden registrar checadas." });
    }

    if (
      !latitud || !longitud || !plantelId ||
      typeof latitud !== "number" || typeof longitud !== "number"
    ) {
      return res.status(400).json({ message: "Todos los campos son obligatorios y deben ser válidos." });
    }

    const plantel = await Plantel.findById(plantelId);
    if (!plantel) {
      return res.status(400).json({ message: "Plantel no encontrado." });
    }

    if (isNaN(plantel.latitud) || isNaN(plantel.longitud)) {
      return res.status(400).json({ message: "Coordenadas del plantel inválidas." });
    }

    const distancia = getDistance(
      { latitude: latitud, longitude: longitud },
      { latitude: plantel.latitud, longitude: plantel.longitud }
    );

    const RANGO_MAX_METROS = 12;
    if (distancia > RANGO_MAX_METROS) {
      return res.status(400).json({
        message: "El empleado está fuera del alcance del plantel.",
        distanciaEnMetros: distancia,
      });
    }

    const hoy = dayjs();
    const horaLimite = hoy.set("hour", 9).set("minute", 0).set("second", 0).set("millisecond", 0);
    const tarde = hoy.isAfter(horaLimite);

    const existeEntradaHoy = await Checada.findOne({
      empleado: empleadoId,
      tipo: "entrada",
      hora: {
        $gte: hoy.startOf("day").toDate(),
        $lt: hoy.endOf("day").toDate(),
      },
    });

    const tipo = existeEntradaHoy ? "salida" : "entrada";

    if (tipo === "salida") {
      const existeSalida = await Checada.findOne({
        empleado: empleadoId,
        tipo: "salida",
        hora: {
          $gte: hoy.startOf("day").toDate(),
          $lt: hoy.endOf("day").toDate(),
        },
      });

      if (existeSalida) {
        return res.status(400).json({ message: "Ya registraste entrada y salida hoy." });
      }
    }

    const nuevaChecada = await Checada.create({
      empleado: empleadoId,
      tipo,
      latitud,
      longitud,
      plantel: plantelId,
      tarde: tipo === "entrada" ? tarde : false,
      hora: hoy.toDate(),
    });

    return res.status(201).json({
      message: `Checada de ${tipo} registrada exitosamente`,
      checada: nuevaChecada,
    });

  } catch (error) {
    console.error("Error al registrar checada:", error);
    res.status(500).json({ message: "Error al registrar checada", error: error.message });
  }
};

export const listarChecadas = async (req, res) => {
  const { id } = req.params;
  try {
    const checadas = await Checada.find({ empleado: id }).sort({ hora: -1 }); // ordenadas por fecha
    res.json(checadas);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener checadas" });
  }
};
