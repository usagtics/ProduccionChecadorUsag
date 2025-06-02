import { Checada } from "../models/checadas.model.js";
import Plantel from "../models/planteles.model.js";
import { getDistance } from "geolib";
import dayjs from "dayjs";
import Empleado from "../models/empleados.model.js"; 


export const registrarChecada = async (req, res) => {
  try {
        console.log("Datos recibidos en registrarChecada:", req.body);

    const { latitud, longitud, plantelId, empleadoId } = req.body;

    const fotoUrl = req.file ? `/uploads/${req.file.filename}` : null;

    if (
      !latitud || !longitud || !plantelId || !empleadoId ||
      isNaN(Number(latitud)) || isNaN(Number(longitud))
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
      { latitude: Number(latitud), longitude: Number(longitud) },
      { latitude: plantel.latitud, longitude: plantel.longitud }
    );

    const RANGO_MAX_METROS = 800;
    if (distancia > RANGO_MAX_METROS) {
      return res.status(400).json({
        message: "El empleado está fuera del alcance del plantel.",
        distanciaEnMetros: distancia,
      });
    }

    const empleado = await Empleado.findById(empleadoId).populate("tipoHorario");
    if (!empleado || !empleado.tipoHorario) {
      return res.status(400).json({ message: "Empleado o tipo de horario no encontrado." });
    }

    const hoy = dayjs();
    let tipo = "entrada";

    const existeEntradaHoy = await Checada.findOne({
      empleado: empleadoId,
      tipo: "entrada",
      hora: {
        $gte: hoy.startOf("day").toDate(),
        $lt: hoy.endOf("day").toDate(),
      },
    });

    if (existeEntradaHoy) {
      tipo = "salida";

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

    const ahora = dayjs();
    let tarde = false;

    if (tipo === "entrada" && (empleado.tipoHorario.entrada || empleado.tipoHorario.hora_entrada)) {
      const entradaStr = empleado.tipoHorario.entrada || empleado.tipoHorario.hora_entrada;
      const [h, m] = entradaStr.split(":");
      const horaEsperada = hoy.set("hour", Number(h)).set("minute", Number(m)).set("second", 0);
      const horaEsperadaConTolerancia = horaEsperada.add(15, "minute");
      tarde = ahora.isAfter(horaEsperadaConTolerancia);
    }

    if (tipo === "salida" && (empleado.tipoHorario.salida || empleado.tipoHorario.hora_salida)) {
      const salidaStr = empleado.tipoHorario.salida || empleado.tipoHorario.hora_salida;
      const [h, m] = salidaStr.split(":");
      const horaEsperada = hoy.set("hour", Number(h)).set("minute", Number(m)).set("second", 0);
      tarde = ahora.isBefore(horaEsperada);
    }

    const nuevaChecada = await Checada.create({
      empleado: empleadoId,
      tipo,
      latitud,
      longitud,
      plantel: plantelId,
      tarde,
      hora: ahora.toDate(),
      tipoHorario: empleado.tipoHorario._id,
      fotoUrl,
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
    const checadas = await Checada.find({ empleado: id })
      .sort({ hora: -1 })
      .populate({
        path: "empleado",
        select: "name email tipoHorario",
        populate: {
          path: "tipoHorario",
          select: "nombre entrada salida",
        },
        
      })
      .populate({
        path: "plantel", 
        select: "nombre",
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

    if (fechaInicio && fechaFin) {
      filtros.hora = {
        $gte: new Date(fechaInicio),
        $lte: new Date(fechaFin),
      };
    }

    if (empleadoId && empleadoId !== "") {
      filtros.empleado = empleadoId;
    }

    if (plantelId && plantelId !== "") {
      filtros.plantel = plantelId;
    }

    const checadas = await Checada.find(filtros)
      .sort({ hora: 1 })
      .populate({
        path: 'empleado',  
        select: 'name email tipoHorario',  
        populate: {
          path: 'tipoHorario',  
          select: 'nombre entrada salida', 
        },
      })
      .populate({
        path: 'plantel',
        select: 'nombre',
      });

    res.status(200).json({ checadas });
  } catch (error) {
    console.error("Error al generar reporte de checadas:", error);
    res.status(500).json({ message: "Error al generar reporte", error: error.message });
  }
};


