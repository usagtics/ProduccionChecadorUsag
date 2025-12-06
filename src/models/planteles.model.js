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
    required: true,
    trim: true,
    minlength: [5, 'La dirección debe tener al menos 5 caracteres.'],
  },
  activo: { 
    type: Boolean, 
    default: true,
  },
  // CAMBIO: IPs permitidas (Array de strings)
  ipsPermitidas: {
    type: [String],
    default: [],
    required: true
  }
}, {
  timestamps: true,
});

plantelSchema.index({ nombre: 1 });

export default mongoose.model('Plantel', plantelSchema);