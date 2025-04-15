import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  role: {
    type: String,
    enum: ['admin', 'employee'],
    default: 'employee',
  },
  photo: {
    type: String, // URL de la foto cargada
  },
  tipoHorario: { type: mongoose.Schema.Types.ObjectId, ref: 'TipoHorario' }, // Referencia al tipo de horario

  dateJoined: {
    type: Date,
    default: Date.now,
  },

});

const Employee = mongoose.model('Employee', employeeSchema);

export default Employee;
