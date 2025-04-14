import { z } from "zod";

export const createTipoHorarioSchema = z.object({
  nombre: z.string({
    required_error: "El nombre es requerido"
  }).min(3, { message: "El nombre debe tener al menos 3 caracteres" }),

  descripcion: z.string().max(200, {
    message: "La descripción no puede superar los 200 caracteres"
  }).optional(),

  fechaCreacion: z.coerce.date({
    required_error: "La fecha de creación es requerida"
  }).or(z.string().datetime()).optional(),
});

export const updateTipoHorarioSchema = z.object({
  nombre: z.string().min(3, { message: "El nombre debe tener al menos 3 caracteres" }).optional(),

  descripcion: z.string().max(200, {
    message: "La descripción no puede superar los 200 caracteres"
  }).optional(),

  fechaCreacion: z.coerce.date().optional(),
});
