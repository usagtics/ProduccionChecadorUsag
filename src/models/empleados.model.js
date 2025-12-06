import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    maxlength: 100,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    match: [/^\S+@\S+\.\S+$/, 'Email no válido'],
  },
  role: {
    type: String,
    // CORRECCIÓN 1: Agregamos 'client' para que coincida con tu controlador
    enum: ['admin', 'employee', 'client'], 
    default: 'employee',
  },
  photo: {
    type: String, 
  },
  tipoHorario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TipoHorario'
  },
  // CORRECCIÓN 2: Cambiamos a false para permitir registro sin plantel inicial
  plantel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Plantel',
    required: false, 
  },
  fechaEntrada: {
    type: Date,
    required: false,
  },
  fechaSalida: {
    type: Date,
    required: false,
  },
  dateJoined: {
    type: Date,
    default: Date.now,
  },
});

const Employee = mongoose.model('Employee', employeeSchema);
export default Employee;