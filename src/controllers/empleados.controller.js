import Employee from '../models/empleados.model.js';
import TipoHorario from "../models/tipoHorario.model.js";

export const getEmployees = async (req, res) => {
  try {
    const employees = await Employee.find().populate('tipoHorario');
    res.json(employees);
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong", error });
  }
};


export const createEmployee = async (req, res) => {
  try {
    console.log("Datos recibidos en el backend:", req.body);

    const { name, email, role, tipoHorario } = req.body;

    // ✅ Validar que sea un ObjectId válido antes de usar findById
    if (!mongoose.Types.ObjectId.isValid(tipoHorario)) {
      return res.status(400).json({ message: "El ID de tipoHorario no es válido" });
    }

    const tipoHorarioExistente = await TipoHorario.findById(tipoHorario);
    if (!tipoHorarioExistente) {
      return res.status(400).json({ message: "Tipo de horario no encontrado" });
    }

    const newEmployee = new Employee({
      name,
      email,
      role,
      tipoHorario,
    });

    const savedEmployee = await newEmployee.save();
    res.json(savedEmployee);
  } catch (error) {
    console.error("Error al crear empleado:", error); // Agrega este log para depurar
    return res.status(500).json({ message: "Error interno del servidor", error: error.message });
  }
};

export const getEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id).populate('tipoHorario');
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json(employee);
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong", error });
  }
};


export const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    return res.sendStatus(204);
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong", error });
  }
};


export const updateEmployee = async (req, res) => {
  try {
    const { name, email, role, tipoHorario } = req.body;

  
    if (tipoHorario) {
      const tipoHorarioExistente = await TipoHorario.findById(tipoHorario);
      if (!tipoHorarioExistente) {
        return res.status(400).json({ message: "Tipo de horario no encontrado" });
      }
    }

    const updatedEmployee = await Employee.findByIdAndUpdate(
      req.params.id, 
      {
        name,
        email,
        role,
        tipoHorario, 
      },
      { new: true } 
    );

    if (!updatedEmployee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    res.json(updatedEmployee); 
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong", error }); // Retorna error si algo falla
  }
};
