import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

// Crear el contexto
const ReporteChecadasContext = createContext();

// Proveedor del contexto
export const ReporteChecadasProvider = ({ children }) => {
  const [checadas, setChecadas] = useState([]);
  const [empleadoId, setEmpleadoId] = useState('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [loading, setLoading] = useState(false);

  // Función para obtener checadas
  const obtenerChecadas = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/checadas/admin', {
        params: {
          empleadoId,
          fechaInicio,
          fechaFin,
        },
      });
      setChecadas(response.data);
    } catch (error) {
      console.error('Error al obtener checadas:', error);
    } finally {
      setLoading(false);
    }
  };

  // Efecto para obtener las checadas cada vez que cambian los filtros
  useEffect(() => {
    if (fechaInicio && fechaFin) {
      obtenerChecadas();
    }
  }, [empleadoId, fechaInicio, fechaFin]);

  // Retornar el proveedor del contexto con su estado y funciones
  return (
    <ReporteChecadasContext.Provider
      value={{
        checadas,
        setChecadas,
        empleadoId,
        setEmpleadoId,
        fechaInicio,
        setFechaInicio,
        fechaFin,
        setFechaFin,
        loading,
        obtenerChecadas,
      }}
    >
      {children}
    </ReporteChecadasContext.Provider>
  );
};

// Hook para acceder al contexto
export const useReporteChecadas = () => useContext(ReporteChecadasContext);
