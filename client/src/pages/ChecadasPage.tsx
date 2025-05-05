import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useChecadas } from "../context/checadasContext";
import { useGeolocation } from "../hooks/useGeolocation";
import { usePlanteles } from "../context/plantelesContext";
import { MapPin, Clock, LogIn, LogOut } from "lucide-react";

interface Checada {
  _id: string;
  hora: Date;
  tipo: string;
  latitud: number;
  longitud: number;
}

const ChecadaPage: React.FC = () => {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const empleadoId = user?.empleadoId;

  const {
    checadas,
    loading,
    error,
    registrarChecada,
    obtenerChecadasEmpleado,
  } = useChecadas();

  const { latitude, longitude, error: geoError } = useGeolocation();
  const { planteles, getPlanteles } = usePlanteles();

  const [tipoChecada, setTipoChecada] = useState("entrada");
  const [selectedPlantel, setSelectedPlantel] = useState("");

  useEffect(() => {
    getPlanteles();
  }, []);

  useEffect(() => {
    if (!authLoading && isAuthenticated && empleadoId) {
      obtenerChecadasEmpleado(empleadoId);
    }
  }, [authLoading, isAuthenticated, empleadoId]);

  const handleRegistrarChecada = async () => {
    if (!latitude || !longitude) {
      alert("No se pudo obtener la ubicación.");
      return;
    }

    if (!empleadoId) {
      alert("No se pudo obtener el ID del empleado.");
      return;
    }

    if (!selectedPlantel) {
      alert("Selecciona un plantel antes de checar.");
      return;
    }

    const data = {
      empleadoId,
      tipo: tipoChecada,
      latitud: latitude,
      longitud: longitude,
      plantelId: selectedPlantel,
    };

    try {
      await registrarChecada(data);
      alert("Checada registrada exitosamente.");
      obtenerChecadasEmpleado(empleadoId);
    } catch (err) {
      alert(error || "Ocurrió un error al registrar la checada.");
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
        Registro de Checadas
      </h1>

      <div className="bg-white shadow-lg rounded-xl p-6 mb-10">
        <div className="flex flex-col sm:flex-row items-center gap-4 mb-6">
          <div className="w-full sm:w-1/3">
            <label className="text-sm font-medium text-gray-600 flex items-center gap-2 mb-1">
              <Clock className="w-4 h-4" /> Tipo de Checada
            </label>
            <select
              value={tipoChecada}
              onChange={(e) => setTipoChecada(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
            >
              <option value="entrada">Entrada</option>
              <option value="salida">Salida</option>
            </select>
          </div>

          <div className="w-full sm:w-1/3">
            <label className="text-sm font-medium text-gray-600 flex items-center gap-2 mb-1">
              <MapPin className="w-4 h-4" /> Selecciona un Plantel
            </label>
            <select
              value={selectedPlantel}
              onChange={(e) => setSelectedPlantel(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Selecciona un plantel</option>
              {planteles.map((plantel: any) => (
                <option key={plantel._id} value={plantel._id}>
                  {plantel.nombre}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleRegistrarChecada}
            disabled={loading || !latitude || !longitude || !selectedPlantel}
            className={`flex items-center gap-2 px-6 py-2 mt-4 sm:mt-7 sm:w-auto w-full rounded-md text-white transition ${
              loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {tipoChecada === "entrada" ? <LogIn className="w-4 h-4" /> : <LogOut className="w-4 h-4" />}
            {loading ? "Registrando..." : "Checar"}
          </button>
        </div>

        {(geoError || error) && (
          <div className="text-red-600 font-medium mt-2">{geoError || error}</div>
        )}
      </div>

      <div className="bg-white shadow-md rounded-xl p-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-800">Historial de Checadas</h2>

        {checadas.length === 0 ? (
          <p className="text-gray-500 text-center">No hay checadas registradas aún.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full table-auto border border-gray-200 rounded-md">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="px-4 py-2 border">Fecha y Hora</th>
                  <th className="px-4 py-2 border">Tipo</th>
                  <th className="px-4 py-2 border">Ubicación</th>
                </tr>
              </thead>
              <tbody className="text-sm text-gray-800">
                {checadas.map((checada: Checada) => (
                  <tr key={checada._id} className="hover:bg-gray-50">
                    <td className="px-4 py-2 border">
                      {new Date(checada.hora).toLocaleString()}
                    </td>
                    <td className="px-4 py-2 border capitalize">{checada.tipo}</td>
                    <td className="px-4 py-2 border">
                      {checada.latitud.toFixed(5)}, {checada.longitud.toFixed(5)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChecadaPage;
