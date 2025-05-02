// models/checadas.model.js
import mongoose from 'mongoose';

const checadaSchema = new mongoose.Schema({
  empleado: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',  // Asegúrate de que 'Empleado' esté definido correctamente
    required: true,
  },
  tipo: {
    type: String,
    required: true,
  },
  latitud: {
    type: Number,  // Cambiado de String a Number
    required: true,
  },
  longitud: {
    type: Number,  // Cambiado de String a Number
    required: true,
  },
  plantel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Plantel',  // Asegúrate de que 'Plantel' esté definido correctamente
    required: true,
  },
  tarde: {
    type: Boolean,
    default: false,
  },
  hora: {
    type: Date,
    required: true,
  }
}, { timestamps: true });

const Checada = mongoose.model('Checada', checadaSchema);

export { Checada };
