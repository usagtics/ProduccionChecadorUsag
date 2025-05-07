import React, { useState, useEffect, useMemo } from "react";
import { getReporteChecadasRequest } from "../../api/checadaReporte";
import * as XLSX from "xlsx"; // Importar la librería xlsx

const ReporteChecadas = () => {
  const [checadas, setChecadas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [visibleEmpleadoId, setVisibleEmpleadoId] = useState(null); // Mostrar/ocultar checadas por empleado

  // Obtener todas las checadas cuando se monta el componente
  const obtenerChecadas = async () => {
    setLoading(true);
    setError(null); // Limpiar error previo
    try {
      const response = await getReporteChecadasRequest();
      setChecadas(response.data.checadas); // [{ empleado, tipo, hora, tarde, ... }]
    } catch (error) {
      console.error("Error al obtener checadas:", error);
      setError("Hubo un error al obtener las checadas. Por favor, inténtelo más tarde.");
    } finally {
      setLoading(false);
    }
  };

  // Agrupar checadas por empleado usando useMemo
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

  // Función para exportar los datos a Excel
  const exportarAExcel = (empleadoId) => {
    // Filtramos las checadas por empleado
    const checadasDelEmpleado = checadas.filter(
      (checada) => checada.empleado?._id === empleadoId
    );

    const datosParaExportar = checadasDelEmpleado.map((checada) => {
      const { empleado, tipo, hora, tarde } = checada;
      return {
        Nombre: empleado?.name || "Empleado desconocido",
        Tipo: tipo,
        Hora: hora, // Ya no es necesario formatear si prefieres mostrar la fecha como está
        Tarde: tarde ? "Sí" : "No",
      };
    });

    // Convertir los datos a un formato de hoja de cálculo
    const ws = XLSX.utils.json_to_sheet(datosParaExportar);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Checadas");

    // Guardar el archivo Excel
    XLSX.writeFile(wb, `${empleadoId}_reporte_checadas.xlsx`);
  };

  useEffect(() => {
    obtenerChecadas();
  }, []);

  return (
    <div className="p-6 max-w-7xl mx-auto bg-white shadow-xl rounded-lg">
      <h1 className="text-3xl font-semibold text-gray-800 mb-6">Reporte de Checadas</h1>

      {loading ? (
        <div className="flex justify-center items-center mt-4">
          <div className="animate-spin h-12 w-12 border-4 border-blue-600 border-t-transparent rounded-full"></div>
          <p className="ml-3 text-lg text-gray-500">Cargando checadas...</p>
        </div>
      ) : error ? (
        <p className="mt-4 text-red-600 text-lg">{error}</p>
      ) : Object.keys(checadasPorEmpleado).length === 0 ? (
        <p className="mt-4 text-gray-600">No se encontraron checadas.</p>
      ) : (
        <div className="mt-6 space-y-6">
          {Object.entries(checadasPorEmpleado).map(([id, { empleado, checadas }]) => (
            <div key={id} className="bg-gray-50 rounded-lg p-6 shadow-lg">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-medium text-gray-700">
                  {empleado?.name || "Empleado desconocido"}
                </h2>
                <button
                  onClick={() =>
                    setVisibleEmpleadoId(visibleEmpleadoId === id ? null : id)
                  }
                  className="bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 transition duration-300"
                >
                  {visibleEmpleadoId === id ? "Ocultar checadas" : "Consultar checadas"}
                </button>
              </div>

              {visibleEmpleadoId === id && (
                <div>
                  <table className="table-auto w-full mt-4 border-t border-gray-300">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-4 py-2 text-sm text-gray-600">Tipo</th>
                        <th className="px-4 py-2 text-sm text-gray-600">Hora</th>
                        <th className="px-4 py-2 text-sm text-gray-600">Tarde</th>
                      </tr>
                    </thead>
                    <tbody className="text-gray-600">
                      {checadas.map((c) => (
                        <tr key={c._id} className="hover:bg-gray-50">
                          <td className="px-4 py-2 text-sm">{c.tipo}</td>
                          <td className="px-4 py-2 text-sm">{c.hora}</td>
                          <td className="px-4 py-2 text-sm">{c.tarde ? "Sí" : "No"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {/* Botón para exportar las checadas del empleado */}
                  <div className="mt-4 text-right">
                    <button
                      onClick={() => exportarAExcel(id)}
                      className="bg-green-600 text-white py-2 px-6 rounded-lg hover:bg-green-700 transition duration-300"
                    >
                      Exportar checadas de {empleado?.name || "Empleado desconocido"} a Excel
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Botón general para exportar los datos a Excel */}
      <div className="mt-6 text-right">
        <button
          onClick={exportarAExcel}
          className="bg-green-600 text-white py-2 px-6 rounded-lg hover:bg-green-700 transition duration-300"
        >
          Exportar todo a Excel
        </button>
      </div>
    </div>
  );
};

export default ReporteChecadas;
