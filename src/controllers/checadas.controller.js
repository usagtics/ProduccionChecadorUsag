import Employee from "../models/empleados.model.js";  // Verifica esta importación
import { Checada } from "../models/checadas.model.js";  // Asegúrate de importar correctamente el modelo
import Plantel from "../models/planteles.model.js";
import { getDistance } from "geolib";
import dayjs from "dayjs";
// Función para registrar una checada
export const registrarChecada = async (req, res) => {
  try {
    const { empleadoId, tipo, latitud, longitud, plantelId } = req.body;

    // Validar los campos obligatorios
    if (
      !empleadoId ||
      !tipo ||
      typeof latitud !== "number" ||
      typeof longitud !== "number" ||
      !plantelId
    ) {
      return res.status(400).json({ message: "Todos los campos son obligatorios" });
    }

    // Buscar el plantel por ID
    const plantel = await Plantel.findById(plantelId);
    if (!plantel) {
      return res.status(400).json({ message: "Plantel no encontrado." });
    }

    // Verificar que las coordenadas del plantel y el empleado sean válidas
    if (isNaN(latitud) || isNaN(longitud) || isNaN(plantel.latitud) || isNaN(plantel.longitud)) {
      return res.status(400).json({ message: "Coordenadas inválidas." });
    }

    // Calcular la distancia entre el empleado y el plantel
    const distancia = getDistance(
      { latitude: latitud, longitude: longitud },
      { latitude: plantel.latitud, longitude: plantel.longitud }
    );

    const RANGO_MAX_METROS = 12;  // Rango máximo de distancia permitido (100 metros)

    // Si la distancia es mayor al rango máximo permitido, devolver error
    if (distancia > RANGO_MAX_METROS) {
      return res.status(400).json({
        message: "El empleado está fuera del alcance del plantel.",
        distanciaEnMetros: distancia,
      });
    }

    // Establecer la hora límite para la entrada (ejemplo: 9:00 AM)
    const horaLimite = dayjs().set("hour", 9).set("minute", 0).set("second", 0).set("millisecond", 0);
    const tarde = dayjs().isAfter(horaLimite);  // Determina si está tarde

    // Verificar si ya existe una entrada registrada para el empleado en el día actual
    const existeEntradaHoy = await Checada.findOne({
      empleado: empleadoId,
      tipo: "entrada",  // Solo verificar entradas
      hora: {
        $gte: dayjs().startOf("day").toDate(),  // Compara desde el inicio del día
        $lt: dayjs().endOf("day").toDate(),  // Hasta el final del día
      },
    });

    if (existeEntradaHoy) {
      return res.status(400).json({ message: "El empleado ya registró su entrada hoy." });
    }

    // Crear la nueva checada
    const nuevaChecada = await Checada.create({
      empleado: empleadoId,
      tipo,
      latitud,
      longitud,
      plantel: plantelId,
      tarde,
      hora: dayjs().toDate(),
    });

    return res.status(201).json({
      message: "Checada registrada exitosamente",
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
    const checadas = await Checada.find({ empleadoId: id });  // Ajusta según tu modelo
    res.json(checadas);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener checadas" });
  }
};
