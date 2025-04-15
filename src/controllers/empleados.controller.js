import Employee from '../models/empleados.model.js';
import tipoHorarioModel from '../models/tipoHorario.model.js';

// Obtener todos los empleados
export const getEmployees = async (req, res) => {
  try {
    // Obtener todos los empleados y hacer populate de tipoHorario con solo la descripción
    const employees = await Employee.find()
      .populate('tipoHorario', 'descripcion') // Esto asegura que solo obtienes el campo descripcion
      .exec();

    // Si algún empleado no tiene asignado un tipoHorario, lo asignamos a null o un valor por defecto
    employees.forEach(employee => {
      if (!employee.tipoHorario) {
        employee.tipoHorario = null; // o algún valor por defecto
      }
    });

    // Devolver la lista de empleados con los datos completos, incluyendo la descripcion del tipoHorario
    return res.json(employees);
  } catch (error) {
    console.error("Error en getEmployees:", error); // 👈 más claro
    return res.status(500).json({ message: "Error al obtener los empleados" });
  }
};

// Crear nuevo empleado
export const createEmployee = async (req, res) => {
  try {
    const { name, email, role, tipoHorarioId } = req.body;

    if (tipoHorarioId) {
      // Validamos si el tipoHorarioId existe en la base de datos
      const horarioExists = await tipoHorarioModel.findById(tipoHorarioId);
      if (!horarioExists) {
        return res.status(400).json({ message: 'Tipo de horario no válido' });
      }
    }

    // Crear el nuevo empleado
    const newEmployee = new Employee({
      name,
      email,
      role,
      tipoHorario: tipoHorarioId  // Asociamos el tipo de horario
    });

    const savedEmployee = await newEmployee.save();
    res.json(savedEmployee);
  } catch (error) {
    console.error("Error al crear el empleado:", error);  // Agrega más detalles del error
    return res.status(500).json({ message: "Error al crear el empleado", error: error.message }); // Retornamos el mensaje del error para depuración
  }
};



// Obtener empleado específico
export const getEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id).populate({
      path: 'tipoHorario',
      select: 'descripcion'
    });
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
    const updatedEmployee = await Employee.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!updatedEmployee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    res.json(updatedEmployee);
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong" });
  }
};
