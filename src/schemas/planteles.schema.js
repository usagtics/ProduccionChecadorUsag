import { z } from "zod";

// Validación para crear un nuevo plantel
export const createPlantelSchema = z.object({
  nombre: z.string({
    required_error: "El nombre del plantel es requerido",
  }).min(3, { message: "El nombre debe tener al menos 3 caracteres" }),

  direccion: z.string({
    required_error: "La dirección del plantel es requerida",
  }).min(5, { message: "La dirección debe tener al menos 5 caracteres" }),

  ciudad: z.string({
    required_error: "La ciudad es requerida",
  }).min(3, { message: "La ciudad debe tener al menos 3 caracteres" }),

  estado: z.string({
    required_error: "El estado es requerido",
  }).min(3, { message: "El estado debe tener al menos 3 caracteres" }),

  activo: z.boolean({
    required_error: "El estado activo es requerido",
  }).refine(val => typeof val === 'boolean', {
    message: "El valor de 'activo' debe ser un booleano",
  }),

  latitud: z.number({
    required_error: "La latitud es requerida",
  }).refine(val => !isNaN(val), {
    message: "La latitud debe ser un número válido",
  }),

  longitud: z.number({
    required_error: "La longitud es requerida",
  }).refine(val => !isNaN(val), {
    message: "La longitud debe ser un número válido",
  })
});

// Validación para actualizar un plantel (todos los campos son opcionales)
export const updatePlantelSchema = z.object({
  nombre: z.string().min(3, { message: "El nombre debe tener al menos 3 caracteres" }).optional(),
  direccion: z.string().min(5, { message: "La dirección debe tener al menos 5 caracteres" }).optional(),
  ciudad: z.string().min(3, { message: "La ciudad debe tener al menos 3 caracteres" }).optional(),
  estado: z.string().min(3, { message: "El estado debe tener al menos 3 caracteres" }).optional(),
  activo: z.boolean().optional(),
  latitud: z.number().refine(val => !isNaN(val), {
    message: "La latitud debe ser un número válido",
  }).optional(),
  longitud: z.number().refine(val => !isNaN(val), {
    message: "La longitud debe ser un número válido",
  }).optional(),
});
