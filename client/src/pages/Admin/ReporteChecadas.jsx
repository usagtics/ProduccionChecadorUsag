import React, { useState, useEffect } from "react";
import axios from "axios";
import dayjs from "dayjs";

const ReporteChecadas = () => {
  // Estados para almacenar los datos y filtros
  const [checadas, setChecadas] = useState([]);
  const [empleadoId, setEmpleadoId] = useState("");
  const [fechaInicio, setFechaInicio] = useState(dayjs().startOf('month').format("YYYY-MM-DD"));
  const [fechaFin, setFechaFin] = useState(dayjs().format("YYYY-MM-DD"));
  const [loading, setLoading] = useState(false);

  // Función para obtener las checadas desde el backend
  const obtenerChecadas = async () => {
    setLoading(true);
    try {
      const response = await axios.get("/api/checadas/admin", {
        params: {
          empleadoId,
          fechaInicio,
          fechaFin,
        },
      });
      setChecadas(response.data);
    } catch (error) {
      console.error("Error al obtener checadas:", error);
    } finally {
      setLoading(false);
    }
  };

  // Effect para obtener las checadas cuando cambian los filtros
  useEffect(() => {
    obtenerChecadas();
  }, [empleadoId, fechaInicio, fechaFin]);

  // Renderizar la tabla de checadas
  const renderTable = () => {
    return (
      <table className="table-auto w-full mt-4">
        <thead>
          <tr>
            <th className="px-4 py-2">Empleado</th>
            <th className="px-4 py-2">Tipo de Horario</th>
            <th className="px-4 py-2">Tipo de Checada</th>
            <th className="px-4 py-2">Hora</th>
            <th className="px-4 py-2">Tarde</th>
          </tr>
        </thead>
        <tbody>
          {checadas.map((checada) => (
            <tr key={checada._id}>
              <td className="border px-4 py-2">{checada.empleado.nombre}</td>
              <td className="border px-4 py-2">{checada.empleado.tipoHorario.nombre}</td>
              <td className="border px-4 py-2">{checada.tipo}</td>
              <td className="border px-4 py-2">{dayjs(checada.hora).format("YYYY-MM-DD HH:mm:ss")}</td>
              <td className="border px-4 py-2">{checada.tarde ? "Sí" : "No"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Reporte de Checadas</h1>

      <div className="mb-4">
        <label className="mr-2">Empleado:</label>
        <input
          type="text"
          value={empleadoId}
          onChange={(e) => setEmpleadoId(e.target.value)}
          placeholder="ID del empleado"
          className="border px-4 py-2"
        />
      </div>

      <div className="mb-4">
        <label className="mr-2">Fecha de inicio:</label>
        <input
          type="date"
          value={fechaInicio}
          onChange={(e) => setFechaInicio(e.target.value)}
          className="border px-4 py-2"
        />
      </div>

      <div className="mb-4">
        <label className="mr-2">Fecha de fin:</label>
        <input
          type="date"
          value={fechaFin}
          onChange={(e) => setFechaFin(e.target.value)}
          className="border px-4 py-2"
        />
      </div>

      <button
        onClick={obtenerChecadas}
        className="bg-blue-500 text-white px-4 py-2 rounded-md"
      >
        Consultar
      </button>

      {loading ? (
        <p className="mt-4">Cargando...</p>
      ) : (
        checadas.length > 0 ? (
          renderTable()
        ) : (
          <p className="mt-4">No se encontraron checadas para los parámetros proporcionados.</p>
        )
      )}
    </div>
  );
};

export default ReporteChecadas;
