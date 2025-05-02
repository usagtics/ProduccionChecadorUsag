import mongoose from 'mongoose';

const plantelSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true,
    trim: true,
    minlength: [3, 'El nombre debe tener al menos 3 caracteres.'],
  },
  direccion: {
    type: String,
    trim: true,
    minlength: [10, 'La dirección debe tener al menos 10 caracteres.'],
  },
  ciudad: {
    type: String,
    trim: true,
  },
  estado: {
    type: String,
    trim: true,
  },
  activo: { 
    type: Boolean, 
    default: true,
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
}, {
  timestamps: true,
});

plantelSchema.index({ nombre: 1 });

export default mongoose.model('Plantel', plantelSchema);
