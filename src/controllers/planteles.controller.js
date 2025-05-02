import Plantel from '../models/planteles.model.js';

export const getPlanteles = async (req, res) => {
  try {
    const planteles = await Plantel.find().exec();
    return res.json(planteles);
  } catch (error) {
    console.error("Error en getPlanteles:", error);
    return res.status(500).json({ message: "Error al obtener los planteles" });
  }
};

export const createPlantel = async (req, res) => {
  try {
    const { nombre, direccion, ciudad, estado, activo, latitud, longitud } = req.body;

    // Verificar que las coordenadas son válidas
    if (isNaN(latitud) || isNaN(longitud)) {
      return res.status(400).json({ message: "Las coordenadas de latitud y longitud son inválidas." });
    }

    const newPlantel = new Plantel({
      nombre,
      direccion,
      ciudad,
      estado,
      activo,
      latitud,
      longitud
    });

    const savedPlantel = await newPlantel.save();
    res.json(savedPlantel);
  } catch (error) {
    console.error("Error al crear el plantel:", error);
    return res.status(500).json({ message: "Error al crear el plantel", error: error.message });
  }
};


export const getPlantel = async (req, res) => {
  try {
    const plantel = await Plantel.findById(req.params.id);
    if (!plantel) return res.status(404).json({ message: 'Plantel no encontrado' });
    res.json(plantel);
  } catch (error) {
    return res.status(500).json({ message: "Error al obtener el plantel" });
  }
};

export const deletePlantel = async (req, res) => {
  try {
    const plantel = await Plantel.findByIdAndDelete(req.params.id);
    if (!plantel) return res.status(404).json({ message: 'Plantel no encontrado' });

    return res.sendStatus(204);
  } catch (error) {
    return res.status(500).json({ message: "Error al eliminar el plantel" });
  }
};

export const updatePlantel = async (req, res) => {
  try {
    const updatedPlantel = await Plantel.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!updatedPlantel) {
      return res.status(404).json({ message: 'Plantel no encontrado' });
    }

    res.json(updatedPlantel);
  } catch (error) {
    return res.status(500).json({ message: "Error al actualizar el plantel" });
  }
};
