import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useChecadas } from "../context/checadasContext";
import { useGeolocation } from "../hooks/useGeolocation";
import { usePlanteles } from "../context/plantelesContext";

interface Checada {
  _id: string;
  hora: Date;
  tipo: string;
  latitud: number;
  longitud: number;
}

const ChecadaPage: React.FC = () => {
  const { user } = useAuth();
  const empleadoId = user?._id;

  // Depurar para asegurarse que el empleadoId se obtiene correctamente
  useEffect(() => {
    console.log("Empleado autenticado:", user); // Muestra el objeto de usuario completo
    console.log("ID del empleado:", empleadoId); // Muestra solo el _id del empleado
  }, [user]);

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
    if (empleadoId) {
      obtenerChecadasEmpleado(empleadoId); // Cargar las checadas del empleado
    }
  }, [empleadoId]);

  useEffect(() => {
    getPlanteles(); // Cargar los planteles disponibles
  }, []);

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
      alert("Selecciona un plantel antes de registrar la checada.");
      return;
    }

    const data = {
      empleadoId,
      tipo: tipoChecada,
      latitud: latitude,
      longitud: longitude,
      plantelId: selectedPlantel,
    };

    console.log("Datos enviados:", data); // ✅ Verifica que los datos estén correctos

    try {
      await registrarChecada(data);
      alert("Checada registrada exitosamente.");
    } catch (err) {
      alert(error || "Ocurrió un error al registrar la checada.");
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-4">Checadas del Empleado</h1>

      {/* Selector de tipo */}
      <select
        value={tipoChecada}
        onChange={(e) => setTipoChecada(e.target.value)}
        className="mb-4 p-2 border rounded"
      >
        <option value="entrada">Entrada</option>
        <option value="salida">Salida</option>
      </select>

      {/* Selector de plantel */}
      <select
        value={selectedPlantel}
        onChange={(e) => setSelectedPlantel(e.target.value)}
        className="mb-4 ml-4 p-2 border rounded"
      >
        <option value="">Selecciona un plantel</option>
        {planteles.map((plantel: any) => (
          <option key={plantel._id} value={plantel._id}>
            {plantel.nombre}
          </option>
        ))}
      </select>

      <br />

      <button
        onClick={handleRegistrarChecada}
        disabled={loading}
        className="bg-blue-500 text-white px-4 py-2 rounded-lg disabled:bg-gray-400"
      >
        {loading ? "Registrando..." : "Checar"}
      </button>

      {geoError && <p className="text-red-500 mt-2">{geoError}</p>}
      {error && <p className="text-red-500 mt-2">{error}</p>}

      <h2 className="mt-6 text-lg font-semibold">Historial de Checadas</h2>
      {checadas.length === 0 ? (
        <p>No hay checadas registradas.</p>
      ) : (
        <table className="min-w-full mt-4 table-auto">
          <thead>
            <tr>
              <th className="px-4 py-2 border">Fecha</th>
              <th className="px-4 py-2 border">Tipo</th>
              <th className="px-4 py-2 border">Ubicación</th>
            </tr>
          </thead>
          <tbody>
            {checadas.map((checada: Checada) => (
              <tr key={checada._id}>
                <td className="px-4 py-2 border">{new Date(checada.hora).toLocaleString()}</td>
                <td className="px-4 py-2 border">{checada.tipo}</td>
                <td className="px-4 py-2 border">
                  {checada.latitud}, {checada.longitud}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ChecadaPage;
