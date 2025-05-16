import React, { useState, useEffect, useMemo } from "react";
import { getReporteChecadasRequest } from "../../api/checadaReporte";
import * as XLSX from "xlsx"; 
import MenuAdmin from "../../menu/menuAdmin";

const ReporteChecadas = () => {
  const [checadas, setChecadas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedEmpleadoId, setSelectedEmpleadoId] = useState(""); 
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const obtenerChecadas = async () => {
    setLoading(true);
    setError(null); 
    try {
      const response = await getReporteChecadasRequest();
      setChecadas(response.data.checadas); 
    } catch (error) {
      console.error("Error al obtener checadas:", error);
      setError("Hubo un error al obtener las checadas. Por favor, inténtelo más tarde.");
    } finally {
      setLoading(false);
    }
  };

  const checadasPorEmpleado = useMemo(() => {
    return checadas.reduce((acc, checada) => {
      const id = checada.empleado?._id || "desconocido";
      if (!acc[id]) {
        acc[id] = {
          empleado: checada.empleado,
          checadas: [],
        };
      }
      acc[id].checadas.push(checada);
      return acc;
    }, {});
  }, [checadas]);

  const empleados = useMemo(() => {
    return Object.entries(checadasPorEmpleado).map(([id, { empleado }]) => ({
      id,
      name: empleado?.name || "Empleado desconocido",
    }));
  }, [checadasPorEmpleado]);

  const empleadoSeleccionado = selectedEmpleadoId
    ? checadasPorEmpleado[selectedEmpleadoId]
    : null;

  const checadasPaginadas = useMemo(() => {
    if (!empleadoSeleccionado) return [];
    const startIndex = (currentPage - 1) * pageSize;
    return empleadoSeleccionado.checadas.slice(startIndex, startIndex + pageSize);
  }, [empleadoSeleccionado, currentPage]);

  const totalPages = empleadoSeleccionado
    ? Math.ceil(empleadoSeleccionado.checadas.length / pageSize)
    : 1;

  const exportarAExcel = () => {
    const checadasDelEmpleado = empleadoSeleccionado?.checadas || [];
    const datosParaExportar = checadasDelEmpleado.map((checada) => {
      const { empleado, tipo, hora, tarde } = checada;
      return {
        Nombre: empleado?.name || "Empleado desconocido",
        Tipo: tipo,
        Hora: hora, 
        Tarde: tarde ? "Sí" : "No",
      };
    });

    const ws = XLSX.utils.json_to_sheet(datosParaExportar);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Checadas");

    XLSX.writeFile(wb, `${selectedEmpleadoId}_reporte_checadas.xlsx`);
  };

  useEffect(() => {
    obtenerChecadas();
  }, []);

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-100">
      <MenuAdmin />
      <div className="flex-1 p-6 md:p-10 overflow-y-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-8 border-b pb-2">
          Reporte de Checadas
        </h1>

        <div className="mb-8">
          <select
            value={selectedEmpleadoId}
            onChange={(e) => {
              setSelectedEmpleadoId(e.target.value);
              setCurrentPage(1); 
            }}
            className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            <option value="">Selecciona un empleado...</option>
            {empleados.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.name}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center items-center mt-8">
            <div className="animate-spin h-10 w-10 border-4 border-blue-500 border-t-transparent rounded-full"></div>
            <p className="ml-4 text-lg text-gray-600">Cargando checadas...</p>
          </div>
        ) : error ? (
          <p className="mt-6 text-red-600 text-center text-lg">{error}</p>
        ) : (
         <div className="space-y-8">
  {empleadoSeleccionado ? (
    <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-lg transition-all duration-300 hover:shadow-xl">
      <header className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800 tracking-tight">
            {empleadoSeleccionado.empleado?.name || "Empleado desconocido"}
          </h2>
          <p className="text-sm text-gray-500">
            {empleadoSeleccionado.empleado?.usuario?.email || "Sin correo"}
          </p>
        </div>
      </header>

      <div className="overflow-x-auto rounded-lg shadow-sm border border-gray-100">
        <table className="min-w-full text-sm text-gray-700">
          <thead className="bg-blue-600 text-white text-xs uppercase">
            <tr>
              <th className="px-6 py-4 text-left font-medium">Tipo</th>
              <th className="px-6 py-4 text-left font-medium">Hora</th>
              <th className="px-6 py-4 text-left font-medium">Tarde</th>
            </tr>
          </thead>
          <tbody>
            {checadasPaginadas.map((c) => (
              <tr
                key={c._id}
                className="border-t border-gray-100 hover:bg-blue-50 transition duration-200"
              >
                <td className="px-6 py-4 capitalize">{c.tipo}</td>
                <td className="px-6 py-4">
                  {new Date(c.hora).toLocaleString("es-MX", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: true,
                  })}
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      c.tarde ? "bg-red-100 text-red-600" : "bg-green-100 text-green-600"
                    }`}
                  >
                    {c.tarde ? "Sí" : "No"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-6">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => prev - 1)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-md transition disabled:opacity-50"
          >
            ← Anterior
          </button>
          <p className="text-gray-600 text-sm font-medium">
            Página {currentPage} de {totalPages}
          </p>
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((prev) => prev + 1)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-md transition disabled:opacity-50"
          >
            Siguiente →
          </button>
        </div>
      )}

      <div className="text-right mt-6">
        <button
          onClick={exportarAExcel}
          className="text-green-700 hover:text-white border border-green-700 hover:bg-green-500 focus:ring-4 focus:outline-none focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center me-2 mb-2 dark:border-green-500 dark:text-green-500 dark:hover:text-white dark:hover:bg-green-600 dark:focus:ring-green-800"
        >
           Exportar checadas
        </button>
      </div>
    </section>
  ) : (
    <p className="text-center text-gray-500 text-lg">
      Selecciona un empleado para ver sus checadas.
    </p>
  )}
</div>
        )}
      </div>
    </div>
  );
};

export default ReporteChecadas;
