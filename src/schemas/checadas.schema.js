import { z } from "zod";

export const createChecadaSchema = z.object({
  empleadoId: z.string({
    required_error: "El ID del empleado es requerido",
  }),
  plantelId: z.string({
    required_error: "El ID del plantel es requerido",
  }),
  tipo: z.enum(["entrada", "salida"], {
    required_error: "El tipo de checada es requerido",
  }),
  fechaHora: z.string({
    required_error: "La fecha y hora de la checada es requerida",
  }),
  latitud: z.number({
    required_error: "La latitud es requerida",
  }),
  longitud: z.number({
    required_error: "La longitud es requerida",
  }),
});
