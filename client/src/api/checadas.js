// api/checadas.js
import axios from "axios";

const API_URL = "http://localhost:4000/api"; // Asegúrate que tu backend usa este prefijo

// POST: Registrar una checada
export const postChecadaRequest = (data) => {
  return axios.post(`${API_URL}/checadas`, data);  // << ruta completa
};

// GET: Obtener checadas de un empleado
export const getChecadasRequest = (empleadoId) => {
  return axios.get(`${API_URL}/checadas/${empleadoId}`);
};
