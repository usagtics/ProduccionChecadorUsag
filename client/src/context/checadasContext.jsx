// context/checadasContext.jsx
import React, { createContext, useContext, useState } from 'react';
import axios from 'axios';  
import { postChecadaRequest, getChecadasRequest } from "../api/checadas";  // Asegúrate de que esta importación sea correcta

const ChecadasContext = createContext();

export const useChecadas = () => useContext(ChecadasContext);

export const ChecadasProvider = ({ children }) => {
  const [checadas, setChecadas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const registrarChecada = async (data) => {
    try {
      const res = await postChecadaRequest(data); 
      return res.data;
    } catch (error) {
      console.error("Error al registrar checada:", error.response.data);
      throw error;
    }
  };

  
  const obtenerChecadasEmpleado = async (empleadoId) => {
    try {
      setLoading(true);
      setError(null);
      const res = await getChecadasRequest(empleadoId); 
      setChecadas(res.data);
    } catch (err) {
      setError("Error al obtener las checadas");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ChecadasContext.Provider
      value={{
        checadas,
        loading,
        error,
        registrarChecada,
        obtenerChecadasEmpleado,
      }}
    >
      {children}
    </ChecadasContext.Provider>
  );
};
