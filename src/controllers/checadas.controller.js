import Checada from "../models/checadas.model.js";
import Plantel from "../models/planteles.model.js";
import Empleado from "../models/empleados.model.js";

// 👇 IMPORTANTE PARA PRODUCCIÓN (AZURE) 👇
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";

// Configuramos dayjs para que trabaje con zonas horarias
dayjs.extend(utc);
dayjs.extend(timezone);

// Definimos la zona horaria de México
const TIMEZONE = "America/Mexico_City";

// ==========================================
// 1. REGISTRAR CHECADA (OPTIMIZADO PARA PROD)
// ==========================================
export const registrarChecada = async (req, res) => {
  try {
    console.log("--- PROCESANDO CHECADA ---");

    const { plantelId, empleadoId } = req.body;
    const fotoUrl = req.file ? `/uploads/${req.file.filename}` : null;

    if (!plantelId || !empleadoId) {
      return res.status(400).json({ message: "Faltan datos obligatorios." });
    }

    const plantel = await Plantel.findById(plantelId);
    if (!plantel) return res.status(400).json({ message: "Plantel no encontrado." });

    // --- VALIDACIÓN IP ---
    // En producción, x-original-forwarded-for es más confiable detrás de proxies
    let ipDetectada = req.headers['x-client-ip'] || 
                      req.headers['x-original-forwarded-for'] || 
                      req.headers['x-forwarded-for'] || 
                      req.headers['x-real-ip'] ||
                      req.socket.remoteAddress || 
                      "NO_DETECTADA";
    
    // Limpiamos la IP (quita prefijos IPv6 como ::ffff:)
    let ipUsuario = String(ipDetectada).replace('::ffff:', '').split(',')[0].trim();
    
    const ipsPermitidas = (plantel.ipsPermitidas && Array.isArray(plantel.ipsPermitidas)) ? plantel.ipsPermitidas : [];
    
    if (ipsPermitidas.length > 0) {
        if (!ipsPermitidas.includes(ipUsuario)) {
            console.warn(`⛔ IP Bloqueada: ${ipUsuario}`);
            return res.status(403).json({ 
                message: `Acceso denegado. Tu IP (${ipUsuario}) no corresponde al WiFi de la institución.` 
            });
        }
    }

    // --- BUSCAR EMPLEADO ---
    const empleado = await Empleado.findById(empleadoId).populate("tipoHorario");
    if (!empleado) return res.status(400).json({ message: "Empleado no encontrado." });
    if (!empleado.tipoHorario) return res.status(400).json({ message: "El empleado no tiene un horario asignado." });

    // 🕒 USAMOS HORA DE MÉXICO (Crucial para Azure)
    const ahora = dayjs().tz(TIMEZONE);
    
    // Definimos límites del día en hora local
    const inicioDia = ahora.startOf("day").toDate();
    const finDia = ahora.endOf("day").toDate();

    let tipo = "entrada";

    // Validar duplicados hoy
    const existeEntradaHoy = await Checada.findOne({
      empleado: empleadoId,
      tipo: "entrada",
      hora: { $gte: inicioDia, $lt: finDia },
    });

    if (existeEntradaHoy) {
      tipo = "salida";
      const existeSalida = await Checada.findOne({
        empleado: empleadoId,
        tipo: "salida",
        hora: { $gte: inicioDia, $lt: finDia },
      });

      if (existeSalida) {
        return res.status(400).json({ message: "Ya registraste entrada y salida hoy." });
      }
    }

    // VARIABLES STATUS
    let tarde = false;
    let status = "Asistencia"; 

    // 🕒 CÁLCULO DE TIEMPO
    if (tipo === "entrada") {
        const entradaStr = empleado.tipoHorario.hora_entrada || empleado.tipoHorario.entrada;
        
        if (entradaStr) {
            const [h, m] = entradaStr.split(":");
            
            // Creamos la fecha "ideal" de entrada usando la fecha de HOY en MÉXICO
            const horaEntradaOficial = ahora.clone().hour(Number(h)).minute(Number(m)).second(0);
            
            // Calculamos diferencia en minutos
            const diferenciaMinutos = ahora.diff(horaEntradaOficial, 'minute');

            console.log(`⏰ Hora Servidor (MX): ${ahora.format('HH:mm')} | Entrada Oficial: ${horaEntradaOficial.format('HH:mm')} | Diff: ${diferenciaMinutos} min`);

            if (diferenciaMinutos <= 15) {
                status = "Asistencia";
                tarde = false;
            } else if (diferenciaMinutos > 15 && diferenciaMinutos <= 20) {
                status = "Retardo";
                tarde = true;
            } else if (diferenciaMinutos > 20) {
                status = "Falta"; // Cuenta como falta administrativa
                tarde = true; 
            }
        } else {
            status = "Sin Horario";
        }
    }
    
    if (tipo === "salida") {
       status = "Salida Registrada";
    }

    // Guardar en BD (MongoDB guarda en UTC, pero la fecha base fue calculada correctamente)
    const nuevaChecada = await Checada.create({
      empleado: empleadoId,
      tipo,
      plantel: plantelId,
      tarde,
      status, 
      hora: ahora.toDate(),
      tipoHorario: empleado.tipoHorario._id,
      ipRegistrada: ipUsuario,
      fotoUrl,
    });

    return res.status(201).json({
      message: `Checada registrada: ${status}`,
      checada: nuevaChecada,
    });

  } catch (error) {
    console.error("Error al registrar checada:", error);
    res.status(500).json({ message: "Error interno del servidor", error: error.message });
  }
};

// ... (El resto de tus funciones listar, reporte, stats se quedan igual)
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
          // Ajustamos fechas considerando zona horaria si es necesario, 
          // pero para reportes simples Date suele bastar si el input viene yyyy-mm-dd
          const start = new Date(fechaInicio); start.setHours(0,0,0,0);
          const end = new Date(fechaFin); end.setHours(23,59,59,999);
          
          filtros.hora = { $gte: start, $lte: end };
        }
    
        if (empleadoId && empleadoId !== "") filtros.empleado = empleadoId;
        if (plantelId && plantelId !== "") filtros.plantel = plantelId;
    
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
            select: 'nombre direccion', 
          });
        
        res.status(200).json({ checadas });
      } catch (error) {
        console.error("Error al generar reporte de checadas:", error);
        res.status(500).json({ message: "Error al generar reporte", error: error.message });
      }
};

// En tu archivo controllers/checadas.controller.js

export const obtenerEstadisticasHoy = async (req, res) => {
  try {
    const { fechaInicio, fechaFin } = req.query;
    let inicio, fin;

    // Configuración de fechas
    if (fechaInicio && fechaFin) {
      inicio = dayjs(fechaInicio).startOf('day').toDate();
      fin = dayjs(fechaFin).endOf('day').toDate();
    } else {
      inicio = dayjs().startOf('day').toDate();
      fin = dayjs().endOf('day').toDate();
    }

    const filtroBase = {
      tipo: 'entrada',
      hora: { $gte: inicio, $lte: fin }
    };

    // 1. Contadores Globales
    const asistencias = await Checada.countDocuments({ ...filtroBase, status: 'Asistencia' });
    const retardos = await Checada.countDocuments({ ...filtroBase, status: 'Retardo' });
    const faltas = await Checada.countDocuments({ ...filtroBase, status: 'Falta' });

    // 2. Desglose por Plantel
    const todosLosPlanteles = await Plantel.find({}, 'nombre _id');
    const statsChecadas = await Checada.aggregate([
        { $match: filtroBase },
        {
            $group: {
                _id: "$plantel",
                asistencias: { $sum: { $cond: [{ $eq: ["$status", "Asistencia"] }, 1, 0] } },
                retardos: { $sum: { $cond: [{ $eq: ["$status", "Retardo"] }, 1, 0] } },
                faltas: { $sum: { $cond: [{ $eq: ["$status", "Falta"] }, 1, 0] } },
                total: { $sum: 1 }
            }
        }
    ]);

    const porPlantel = todosLosPlanteles.map(plantel => {
        const datos = statsChecadas.find(s => String(s._id) === String(plantel._id));
        return {
            nombre: plantel.nombre,
            asistencias: datos ? datos.asistencias : 0,
            retardos: datos ? datos.retardos : 0,
            faltas: datos ? datos.faltas : 0,
            total: datos ? datos.total : 0
        };
    });

    // 3. Historial Por Mes
    const inicioAnio = dayjs(inicio).startOf('year').toDate();
    const finAnio = dayjs(inicio).endOf('year').toDate();

    const historialMensual = await Checada.aggregate([
        { 
            $match: { 
                tipo: 'entrada',
                hora: { $gte: inicioAnio, $lte: finAnio }
            } 
        },
        {
            $group: {
                _id: { $month: "$hora" },
                total: { $sum: 1 }
            }
        },
        { $sort: { "_id": 1 } }
    ]);

    const nombresMeses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
    const datosPorMes = nombresMeses.map((nombre, index) => {
        const mesNumero = index + 1;
        const datos = historialMensual.find(m => m._id === mesNumero);
        return {
            mes: nombre,
            total: datos ? datos.total : 0
        };
    });

    // ======================================================
    // 4. CORRECCIÓN AQUÍ: TOP INCIDENCIAS (FALTAS Y RETARDOS)
    // ======================================================
    const topRetardos = await Checada.aggregate([
      {
        $match: {
          tipo: 'entrada',
          hora: { $gte: inicio, $lte: fin },
          // AQUI ESTA EL ARREGLO: Usamos $in para incluir ambos
          status: { $in: ["Retardo", "Falta"] } 
        }
      },
      {
        $group: {
          _id: "$empleado", 
          total: { $sum: 1 }
        }
      },
      { $sort: { total: -1 } }, 
      { $limit: 5 }, 
      {
        $lookup: {
          from: "employees", // <--- CAMBIO: De "empleados" a "employees"
          localField: "_id", // El ID del empleado en la colección Checadas
          foreignField: "_id", // El ID en la colección Employees
          as: "datosEmpleado"
        }
      },
      { $unwind: "$datosEmpleado" },
      {
        $project: {
          nombre: "$datosEmpleado.name", // Ajusta si en tu BD es 'nombre'
          apellidos: "$datosEmpleado.apellidos",
          departamento: "$datosEmpleado.departamento",
          total: 1
        }
      }
    ]);

    res.json({
      asistencias,
      retardos,
      faltas,
      porPlantel,
      porMes: datosPorMes,
      topRetardos, 
      rango: { inicio, fin }
    });

  } catch (error) {
    console.error("Error al obtener estadísticas:", error);
    res.status(500).json({ message: "Error al cargar estadísticas" });
  }
};