import mongoose from 'mongoose';

const TipoHorarioSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true,
    trim: true,
  },
  descripcion: {
    type: String,
    trim: true,
  },
  fechaCreacion: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('TipoHorario', TipoHorarioSchema);
