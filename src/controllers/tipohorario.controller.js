import TipoHorario from '../models/tipoHorario.model.js';
import { createTipoHorarioSchema, updateTipoHorarioSchema } from '../schemas/tipohorario.schema.js';

export const getTipoHorarios = async (req, res) => {
  try {
    const tipos = await TipoHorario.find();
    res.json(tipos);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener tipos de horario" });
  }
};

// Crear un nuevo tipo de horario
export const createTipoHorario = async (req, res) => {
  try {
    // Validamos los datos con Zod
    const parsedData = createTipoHorarioSchema.parse(req.body);

    // Si los datos son válidos, continuamos con la creación
    const nuevoHorario = new TipoHorario(parsedData);
    const savedHorario = await nuevoHorario.save();

    res.json(savedHorario);
  } catch (error) {
    // Si la validación falla, Zod lanzará un error
    return res.status(400).json({ message: error.errors[0].message });
  }
};

// Obtener un tipo de horario por ID
export const getTipoHorario = async (req, res) => {
  try {
    const tipo = await TipoHorario.findById(req.params.id);
    if (!tipo) return res.status(404).json({ message: "Tipo de horario no encontrado" });
    res.json(tipo);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener tipo de horario" });
  }
};

// Eliminar un tipo de horario
export const deleteTipoHorario = async (req, res) => {
  try {
    const deleted = await TipoHorario.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Tipo de horario no encontrado" });
    res.sendStatus(204);
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar tipo de horario" });
  }
};

// Actualizar un tipo de horario
export const updateTipoHorario = async (req, res) => {
  try {
    // Validamos los datos con Zod
    const parsedData = updateTipoHorarioSchema.parse(req.body);

    // Si los datos son válidos, continuamos con la actualización
    const updated = await TipoHorario.findByIdAndUpdate(req.params.id, parsedData, { new: true });

    if (!updated) return res.status(404).json({ message: "Tipo de horario no encontrado" });

    res.json(updated);
  } catch (error) {
    // Si la validación falla, Zod lanzará un error
    return res.status(400).json({ message: error.errors[0].message });
  }
};
