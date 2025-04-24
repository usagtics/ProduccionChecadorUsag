// src/context/tipoHorarioContext.jsx
import React, { createContext, useContext, useState, useCallback } from "react";
import {
  createTipoHorarioRequest,
  getTipoHorariosRequest,
  deleteTipoHorarioRequest,
  getTipoHorarioRequest,
  updateTipoHorarioRequest
} from "../api/tipoHorario";
import Swal from "sweetalert2";


const TipoHorarioContext = createContext();

export const useTipoHorario = () => {
  const context = useContext(TipoHorarioContext);
  if (!context) {
    throw new Error("useTipoHorario must be used within a TipoHorarioProvider");
  }
  return context;
};

export function TipoHorarioProvider({ children }) {
  const [tipoHorarios, setTipoHorarios] = useState([]);

  const getTipoHorarios = useCallback(async () => {
    try {
      const res = await getTipoHorariosRequest();
      setTipoHorarios(res.data);
    } catch (error) {
      console.error("Error al obtener tipos de horario:", error);
    }
  }, []);

  const createTipoHorario = async (tipoHorario) => {
    try {
      const res = await createTipoHorarioRequest(tipoHorario);
      console.log("Tipo de horario creado:", res.data);
      Swal.fire("¡Éxito!", "Tipo de horario creado correctamente.", "success");
    } catch (error) {
      console.error("Error al crear tipo de horario:", error);
      Swal.fire("Error", "Hubo un problema al crear el tipo de horario.", "error");
    }
  };

  const deleteTipoHorario = async (id) => {
    try {
      const res = await deleteTipoHorarioRequest(id);
      if (res.status === 204) {
        setTipoHorarios(tipoHorarios.filter((item) => item._id !== id));
        Swal.fire("Eliminado", "Tipo de horario eliminado correctamente.", "success");
      }
    } catch (error) {
      console.error("Error al eliminar tipo de horario:", error);
      Swal.fire("Error", "No se pudo eliminar el tipo de horario.", "error");
    }
  };

  const getTipoHorario = async (id) => {
    try {
      const res = await getTipoHorarioRequest(id);
      return res.data;
    } catch (error) {
      console.error("Error al obtener tipo de horario:", error);
    }
  };

  const updateTipoHorario = async (id, tipoHorario) => {
    try {
      await updateTipoHorarioRequest(id, tipoHorario);
      Swal.fire("¡Actualizado!", "El tipo de horario fue actualizado correctamente.", "success");

    } catch (error) {
      console.error("Error al actualizar tipo de horario:", error);
      Swal.fire("Error", "Hubo un problema al actualizar el tipo de horario.", "error");
    }
  };

  return (
    <TipoHorarioContext.Provider
      value={{
        tipoHorarios,
        createTipoHorario,
        getTipoHorarios,
        deleteTipoHorario,
        getTipoHorario,
        updateTipoHorario,
      }}
    >
      {children}
    </TipoHorarioContext.Provider>
  );
}
