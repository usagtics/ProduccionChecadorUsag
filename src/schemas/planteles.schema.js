import { z } from "zod";

// Validación para crear un nuevo plantel
export const createPlantelSchema = z.object({
  nombre: z.string({
    required_error: "El nombre del plantel es requerido",
  }).min(3, { message: "El nombre debe tener al menos 3 caracteres" }),

  direccion: z.string({
    required_error: "La dirección del plantel es requerida",
  }).min(5, { message: "La dirección debe tener al menos 5 caracteres" }),

  activo: z.boolean().optional(),

  // CAMBIO: Validamos que sea un array de strings y no esté vacío
  ipsPermitidas: z.array(z.string(), {
    required_error: "Se requiere al menos una IP",
  }).nonempty({ message: "Debes registrar al menos una IP autorizada" }),
});

// Validación para actualizar
export const updatePlantelSchema = z.object({
  nombre: z.string().min(3).optional(),
  direccion: z.string().min(5).optional(),
  activo: z.boolean().optional(),
  ipsPermitidas: z.array(z.string()).nonempty().optional(),
});