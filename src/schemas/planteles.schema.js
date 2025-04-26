import { z } from "zod";

export const createPlantelSchema = z.object({
  nombre: z.string({
    required_error: "El nombre del plantel es requerido",
  }).min(3, { message: "El nombre debe tener al menos 3 caracteres" }),

  direccion: z.string({
    required_error: "La dirección del plantel es requerida",
  }).min(5, { message: "La dirección debe tener al menos 5 caracteres" }),

  activo: z.boolean({
    required_error: "El estado activo es requerido",
  }).refine(val => typeof val === 'boolean', {
    message: "El valor de 'activo' debe ser un booleano",
  })
  
});

export const updatePlantelSchema = z.object({
  nombre: z.string().min(3, { message: "El nombre debe tener al menos 3 caracteres" }).optional(),
  direccion: z.string().min(5, { message: "La dirección debe tener al menos 5 caracteres" }).optional(),
  activo: z.boolean().optional()
});
