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
        Hora: new Date(hora).toLocaleString("es-MX", {
          day: "2-digit",
          month: "long",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }),
        Tarde: tarde ? "Sí" : "No",
      };
    });

    const ws = XLSX.utils.json_to_sheet(datosParaExportar);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Checadas");

    const nombreEmpleado = empleadoSeleccionado?.empleado?.name
      ? empleadoSeleccionado.empleado.name.replace(/\s+/g, "_").toLowerCase()
      : "empleado_desconocido";

    const fechaHoy = new Date().toISOString().slice(0, 10);
    const nombreArchivo = `${nombreEmpleado}_reporte_checadas_${fechaHoy}.xlsx`;

    XLSX.writeFile(wb, nombreArchivo);
  };

  const exportarTodoAExcel = () => {
    const wb = XLSX.utils.book_new();

    Object.values(checadasPorEmpleado).forEach(({ empleado, checadas }) => {
      const datos = checadas.map((checada) => ({
        Nombre: empleado?.name || "Empleado desconocido",
        Tipo: checada.tipo,
        Hora: new Date(checada.hora).toLocaleString("es-MX", {
          day: "2-digit",
          month: "long",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }),
        Tarde: checada.tarde ? "Sí" : "No",
      }));

      const nombreEmpleado = (empleado?.name || "Empleado_desconocido")
        .replace(/\s+/g, "_")
        .toLowerCase();

      const ws = XLSX.utils.json_to_sheet(datos);
      XLSX.utils.book_append_sheet(wb, ws, nombreEmpleado.substring(0, 31));
    });

    const fechaHoy = new Date().toISOString().slice(0, 10);
    const nombreArchivo = `reporte_checadas_todos_${fechaHoy}.xlsx`;

    XLSX.writeFile(wb, nombreArchivo);
  };

  useEffect(() => {
    obtenerChecadas();
  }, []);

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-100">
      <MenuAdmin />
      <div className="flex-1 p-4 sm:p-6 md:p-10 overflow-y-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 md:mb-8 border-b pb-2 flex-wrap gap-4">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-800">
            Reporte de Checadas
          </h1>
          <button
            onClick={exportarTodoAExcel}
            className="w-full md:w-auto text-blue-700 hover:text-white border border-blue-700 hover:bg-blue-500 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center"
          >
            Descargar Reporte Completo
          </button>
        </div>

        <div className="mb-6 sm:mb-8">
          <select
            value={selectedEmpleadoId}
            onChange={(e) => {
              setSelectedEmpleadoId(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full sm:w-72 p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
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
              <section className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 shadow-lg transition-all duration-300 hover:shadow-xl">
                <header className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 gap-3">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 tracking-tight">
                      {empleadoSeleccionado.empleado?.name || "Empleado desconocido"}
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-500">
                      {empleadoSeleccionado.empleado?.email || "Sin correo"}
                    </p>
                  </div>
                </header>

                <div className="overflow-x-auto rounded-lg shadow-sm border border-gray-100">
                  <table className="min-w-full text-sm text-gray-700">
                    <thead className="bg-blue-600 text-white text-xs uppercase">
                      <tr>
                        <th className="px-3 sm:px-6 py-3 text-left font-medium">Tipo</th>
                        <th className="px-3 sm:px-6 py-3 text-left font-medium">Hora</th>
                        <th className="px-3 sm:px-6 py-3 text-left font-medium">Tarde</th>
                        <th className="px-3 sm:px-6 py-3 text-left font-medium">Foto</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(
                        checadasPaginadas.reduce((acc, checada) => {
                          const fecha = new Date(checada.hora).toLocaleDateString("es-MX", {
                            weekday: "long",
                            day: "2-digit",
                            month: "long",
                            year: "numeric",
                          });
                          if (!acc[fecha]) acc[fecha] = [];
                          acc[fecha].push(checada);
                          return acc;
                        }, {})
                      ).map(([fecha, checadasDelDia]) => (
                        <React.Fragment key={fecha}>
                          <tr className="bg-gray-100 text-gray-800 text-sm font-semibold">
                            <td colSpan="4" className="px-3 sm:px-6 py-2">
                              {fecha.charAt(0).toUpperCase() + fecha.slice(1)}
                            </td>
                          </tr>
                          {checadasDelDia.map((c) => (
                            <tr
                              key={c._id}
                              className="border-t border-gray-100 hover:bg-blue-50 transition duration-200"
                            >
                              <td className="px-3 sm:px-6 py-2 capitalize">{c.tipo}</td>
                              <td className="px-3 sm:px-6 py-2">
                                {new Date(c.hora).toLocaleTimeString("es-MX", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                  hour12: true,
                                })}
                              </td>
                              <td className="px-3 sm:px-6 py-2">
                                <span
                                  className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                    c.tarde ? "bg-red-100 text-red-600" : "bg-green-100 text-green-600"
                                  }`}
                                >
                                  {c.tarde ? "Sí" : "No"}
                                </span>
                              </td>
                          <td className="px-3 sm:px-6 py-2">
  {c.fotoUrl ? (
    <a href={`http://localhost:4000${c.fotoUrl}`} target="_blank" rel="noopener noreferrer">
      <img
        src={`http://localhost:4000${c.fotoUrl}`}
        alt="Foto de checada"
        className="w-16 h-16 object-cover rounded-md border border-gray-300 cursor-pointer"
      />
    </a>
  ) : (
    <span className="text-gray-400 italic text-sm">Sin foto</span>
  )}
</td>

                            </tr>
                          ))}

                          {!checadasDelDia.some((c) => c.tipo.toLowerCase() === "salida") && (
                            <tr className="bg-yellow-100 text-yellow-800 font-semibold text-sm">
                              <td colSpan="4" className="px-3 sm:px-6 py-2">
                                ⚠️ Falta checada de salida este día.
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>

                {totalPages > 1 && (
                  <div className="flex flex-col sm:flex-row justify-between items-center mt-6 gap-3">
                    <button
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((prev) => prev - 1)}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-md transition disabled:opacity-50"
                    >
                      ← Anterior
                    </button>
                    <p className="text-gray-600 text-sm font-medium">
                      Página {currentPage} de {totalPages}
                    </p>
                    <button
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage((prev) => prev + 1)}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-md transition disabled:opacity-50"
                    >
                      Siguiente →
                    </button>
                  </div>
                )}

                <div className="text-center sm:text-right mt-6">
                  <button
                    onClick={exportarAExcel}
                    className="inline-block text-green-700 hover:text-white border border-green-700 hover:bg-green-500 focus:ring-4 focus:outline-none focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center"
                  >
                    Exportar Reporte Individual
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
