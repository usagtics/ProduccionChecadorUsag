// models/checadas.model.js
import mongoose from 'mongoose';

const checadaSchema = new mongoose.Schema({
  empleado: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true,
  },
  tipo: {
    type: String,
    enum: ['entrada', 'salida'],
    required: true,
  },
  latitud: {
    type: Number,
    required: true,
  },
  longitud: {
    type: Number,
    required: true,
  },
  plantel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Plantel',
    required: true,
  },
  tarde: {
    type: Boolean,
    default: false,
  },
  tipoHorario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "TipoHorario",
    required: true,
  },
  hora: {
    type: Date,
    required: true,
  },
  fotoUrl: {
    type: String, // Aquí se guardará la URL del archivo en Firebase, Cloudinary o S3
  }
}, { timestamps: true });


const Checada = mongoose.model('Checada', checadaSchema);

export { Checada };
