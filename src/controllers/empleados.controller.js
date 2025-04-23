import Employee from '../models/empleados.model.js';
import tipoHorarioModel from '../models/tipoHorario.model.js';

export const getEmployees = async (req, res) => {
  try {
    const employees = await Employee.find()
      .populate('tipoHorario', 'descripcion')
      .exec();

    employees.forEach(employee => {
      if (!employee.tipoHorario) {
        employee.tipoHorario = null;
      }
    });

    return res.json(employees);
  } catch (error) {
    console.error("Error en getEmployees:", error);
    return res.status(500).json({ message: "Error al obtener los empleados" });
  }
};

// Crear nuevo empleado
export const createEmployee = async (req, res) => {
  try {
    const { name, email, role, tipoHorario } = req.body;

    if (tipoHorario) {
      const horarioExists = await tipoHorarioModel.findById(tipoHorario);
      if (!horarioExists) {
        return res.status(400).json({ message: 'Tipo de horario no válido' });
      }
    }

    const newEmployee = new Employee({
      name,
      email,
      role,
      tipoHorario
    });

    const savedEmployee = await newEmployee.save();

    // Poblamos el tipoHorario para incluir la descripción en la respuesta
    const populatedEmployee = await Employee.findById(savedEmployee._id).populate('tipoHorario', 'descripcion');

    res.json(populatedEmployee);
  } catch (error) {
    console.error("Error al crear el empleado:", error);
    return res.status(500).json({ message: "Error al crear el empleado", error: error.message });
  }
};

// Obtener empleado específico
export const getEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id).populate('tipoHorario', 'descripcion');
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json(employee);
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong" });
  }
};

// Eliminar empleado
export const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    return res.sendStatus(204);
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong" });
  }
};

// Actualizar empleado
export const updateEmployee = async (req, res) => {
  try {
    const { tipoHorario } = req.body;

    if (tipoHorario) {
      const horarioExists = await tipoHorarioModel.findById(tipoHorario);
      if (!horarioExists) {
        return res.status(400).json({ message: 'Tipo de horario no válido' });
      }
    }

    const updatedEmployee = await Employee.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate('tipoHorario', 'descripcion');

    if (!updatedEmployee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    res.json(updatedEmployee);
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong" });
  }
};
