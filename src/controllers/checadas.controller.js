import { Checada } from "../models/checadas.model.js";
import Plantel from "../models/planteles.model.js";
import { getDistance } from "geolib";
import dayjs from "dayjs";
import Empleado from "../models/empleados.model.js"; // Asegúrate de tener el modelo de Empleado

export const registrarChecada = async (req, res) => {
  try {
    const { latitud, longitud, plantelId, empleadoId } = req.body;

    if (
      !latitud || !longitud || !plantelId || !empleadoId ||
      typeof latitud !== "number" || typeof longitud !== "number"
    ) {
      return res.status(400).json({ message: "Todos los campos son obligatorios y deben ser válidos." });
    }

    // Validar si el plantel existe
    const plantel = await Plantel.findById(plantelId);
    if (!plantel) {
      return res.status(400).json({ message: "Plantel no encontrado." });
    }

    // Validar si las coordenadas del plantel son correctas
    if (isNaN(plantel.latitud) || isNaN(plantel.longitud)) {
      return res.status(400).json({ message: "Coordenadas del plantel inválidas." });
    }

    // Calcular distancia
    const distancia = getDistance(
      { latitude: latitud, longitude: longitud },
      { latitude: plantel.latitud, longitude: plantel.longitud }
    );

    const RANGO_MAX_METROS = 30;
    if (distancia > RANGO_MAX_METROS) {
      return res.status(400).json({
        message: "El empleado está fuera del alcance del plantel.",
        distanciaEnMetros: distancia,
      });
    }

    // Obtener el tipo de horario del empleado
    const empleado = await Empleado.findById(empleadoId).populate("tipoHorario");
    if (!empleado || !empleado.tipoHorario) {
      return res.status(400).json({ message: "Empleado o tipo de horario no encontrado." });
    }

    // Obtener la hora actual
    const hoy = dayjs();
    const horaLimite = hoy.set("hour", 9).set("minute", 0).set("second", 0).set("millisecond", 0);
    const tarde = hoy.isAfter(horaLimite);

    // Verificar si ya registró una entrada hoy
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
      tipoHorario: empleado.tipoHorario._id, 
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

// Método para listar checadas
export const listarChecadas = async (req, res) => {
  const { id } = req.params;
  try {
    const checadas = await Checada.find({ empleado: id })
      .sort({ hora: -1 })
      .populate({
        path: "empleado",
        select: "name tipoHorario", 
        populate: {
          path: "tipoHorario",
          select: "nombre entrada salida",
        },
      });

    res.json(checadas);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener checadas" });
  }
};

export const generarReporteChecadas = async (req, res) => {
  try {
    const { fechaInicio, fechaFin, empleadoId, plantelId } = req.query;

    const filtros = {};

    // Filtros para la fecha
    if (fechaInicio && fechaFin) {
      filtros.hora = {
        $gte: new Date(fechaInicio),
        $lte: new Date(fechaFin),
      };
    }

    // Filtros adicionales
    if (empleadoId && empleadoId !== "") {
      filtros.empleado = empleadoId;
    }

    if (plantelId && plantelId !== "") {
      filtros.plantel = plantelId;
    }

    // Obtener las checadas con populate
    const checadas = await Checada.find(filtros)
      .sort({ hora: 1 })
      .populate({
        path: 'empleado',  // Referencia al modelo de 'Empleado'
        select: 'name tipoHorario',  // Asegúrate de que 'name' esté incluido
        populate: {
          path: 'tipoHorario',  // Poblar el tipoHorario
          select: 'nombre entrada salida',  // Campos específicos que deseas del tipoHorario
        },
      })
      .populate({
        path: 'plantel',  // Poblar el plantel
        select: 'nombre',
      });

    // Enviar la respuesta con los datos de las checadas
    res.status(200).json({ checadas });
  } catch (error) {
    console.error("Error al generar reporte de checadas:", error);
    res.status(500).json({ message: "Error al generar reporte", error: error.message });
  }
};


