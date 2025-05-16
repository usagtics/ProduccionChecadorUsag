import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useChecadas } from "../context/checadasContext";
import { useGeolocation } from "../hooks/useGeolocation";
import { usePlanteles } from "../context/plantelesContext";
import { MapPin, Clock, LogIn, LogOut } from "lucide-react";
import MenuClient from "../menu/menuClient";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

interface Checada {
  _id: string;
  hora: Date;
  tipo: string;
  latitud: number;
  longitud: number;
  empleado: {
    tipoHorario: {
      nombre: string;
    };
  };
  plantel: string;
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
  const [checadasFiltradas, setChecadasFiltradas] = useState<Checada[]>([]);
  const [fechaSeleccionada, setFechaSeleccionada] = useState<string>(() => {
    const hoy = new Date();
    return hoy.toISOString().split("T")[0];
  });

  const [horaActual, setHoraActual] = useState(new Date());
  const [tipoHorario, setTipoHorario] = useState<string | undefined>("");

  const horarios = {
    matutino: { entrada: "08:00", salida: "14:00" },
    vespertino: { entrada: "14:00", salida: "20:00" },
    nocturno: { entrada: "20:00", salida: "02:00" },
  };

  useEffect(() => {
    if (user && user.empleado && user.empleado.tipoHorario) {
      setTipoHorario(user.empleado.tipoHorario.nombre);
    }
  }, [user]);

  useEffect(() => {
    getPlanteles();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => setHoraActual(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!authLoading && isAuthenticated && empleadoId) {
      obtenerChecadasEmpleado(empleadoId);
    }
  }, [authLoading, isAuthenticated, empleadoId]);

  useEffect(() => {
    if (checadas.length > 0) {
      const filtradas = checadas.filter((checada: Checada) => {
        const fechaChecada = new Date(checada.hora).toISOString().split("T")[0];
        return fechaChecada === fechaSeleccionada;
      });
      setChecadasFiltradas(filtradas);
    } else {
      setChecadasFiltradas([]);
    }
  }, [checadas, fechaSeleccionada]);

const isDentroHorario = (): boolean => {
  if (!tipoHorario || !(tipoHorario.toLowerCase() in horarios)) return false;

  const horario = horarios[tipoHorario.toLowerCase() as keyof typeof horarios];
  const ahora = new Date();
  const horaInicio = horario.entrada;

  if (!horaInicio) return false;

  const [horaInicioH, horaInicioM] = horaInicio.split(":").map(Number);
  const horaReferencia = new Date();
  horaReferencia.setHours(horaInicioH, horaInicioM, 0, 0);

  const diferenciaMin = Math.abs(ahora.getTime() - horaReferencia.getTime()) / 60000;

  return diferenciaMin <= 30;
};


const handleRegistrarChecada = async () => {
  if (!latitude || !longitude) {
    toast.error("No se pudo obtener la ubicación.");
    return;
  }

  if (!empleadoId) {
    toast.error("ID de empleado inválido.");
    return;
  }

  if (!selectedPlantel) {
    toast.warning("Selecciona un plantel.");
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
    
    if (tipoHorario) {
      const horaReferencia = horarios[tipoHorario.toLowerCase() as keyof typeof horarios].entrada;
      const ahora = new Date();

      const [horaReferenciaH, horaReferenciaM] = horaReferencia.split(":").map(Number);
      const horaReferenciaDate = new Date();
      horaReferenciaDate.setHours(horaReferenciaH, horaReferenciaM, 0, 0);

      const horaChecada = ahora.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      const esTarde = ahora > horaReferenciaDate;
      if (esTarde) {
        toast.warning(`Llegaste tarde. Tu checada fue registrada a las ${horaChecada}.`);
      } else {
        toast.success(`Llegaste a tiempo. Tu checada fue registrada a las ${horaChecada}.`);
      }
    } else {
      toast.success("Checada registrada exitosamente.");
    }

    obtenerChecadasEmpleado(empleadoId);
  } catch (err) {
    toast.error("Ocurrió un error al registrar.");
  }
};





  const colorClase =
    tipoChecada === "entrada"
      ? "bg-green-600 hover:bg-green-700"
      : "bg-red-600 hover:bg-red-700";

  return (
    <div className="flex flex-col md:flex-row min-h-screen">
      <MenuClient />

      <div className="flex-1 flex items-center justify-center bg-gray-50 p-6">
        <div className="w-full max-w-3xl">
          <ToastContainer position="top-right" autoClose={3000} />

          <h1 className="text-2xl sm:text-3xl font-bold text-center mb-4 text-gray-800">
            Checador de Personal
          </h1>

          <div className="text-center text-4xl font-semibold text-gray-800 tracking-wide mb-6">
            {horaActual.toLocaleTimeString()}
          </div>

          {tipoHorario ? (
            <div className="text-center text-lg font-medium text-gray-600">
              <p>
                Tipo de Horario: <strong>{tipoHorario}</strong>
              </p>
            </div>
          ) : (
            <p className="text-center text-lg font-medium text-gray-600">
              Cargando tipo de horario...
            </p>
          )}

          <div className="bg-white shadow-xl rounded-xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label className="text-sm font-semibold text-gray-600 flex items-center gap-2 mb-1">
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

              <div className="flex-1">
                <label className="text-sm font-semibold text-gray-600 flex items-center gap-2 mb-1">
                  <MapPin className="w-4 h-4" /> Plantel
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

                {selectedPlantel && (
                  <p className="text-sm text-gray-500 mt-1">
                    Plantel seleccionado: <strong>{planteles.find((p: { _id: string; nombre: string }) => p._id === selectedPlantel)?.nombre}</strong>
                  </p>
                )}
              </div>
            </div>

            <button
              onClick={handleRegistrarChecada}
              disabled={loading || !latitude || !longitude || !selectedPlantel}
              className={`flex items-center justify-center gap-2 w-full py-3 rounded-md text-white text-lg transition ${loading ? "bg-gray-400 cursor-not-allowed" : colorClase}`}
            >
              {tipoChecada === "entrada" ? <LogIn /> : <LogOut />}
              {loading ? "Registrando..." : "Checar"}
            </button>

            {(geoError || error) && (
              <p className="text-red-600 font-medium text-center">
                {geoError || error}
              </p>
            )}
          </div>

          <div className="bg-white mt-8 shadow-md rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800 text-center">
              Historial de Checadas
            </h2>

            <div className="mb-6 text-center">
              <label className="font-medium text-gray-700 mr-2">
                Filtrar por fecha:
              </label>
              <input
                type="date"
                value={fechaSeleccionada}
                onChange={(e) => setFechaSeleccionada(e.target.value)}
                className="border border-gray-300 p-2 rounded-md"
              />
            </div>

            {checadasFiltradas.length === 0 ? (
              <p className="text-gray-500 text-center">
                No hay checadas registradas para esta fecha.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                {checadasFiltradas.map((checada) => (
                  <div
                    key={checada._id}
                    className="p-4 bg-white shadow-md rounded-lg border"
                  >
                    <p className="text-gray-700 font-semibold">
                      <Clock className="inline mr-1 w-4 h-4" />
                      {new Date(checada.hora).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                    <p className={`capitalize font-medium ${checada.tipo === "entrada" ? "text-green-600" : "text-red-600"}`}>
                      {checada.tipo}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      📍 {checada.latitud.toFixed(5)}, {checada.longitud.toFixed(5)}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      Tipo de Horario: <strong>{checada.empleado.tipoHorario.nombre}</strong>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChecadaPage;
