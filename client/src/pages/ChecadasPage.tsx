import React, { useEffect, useState, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { useChecadas } from "../context/checadasContext";
import { useGeolocation } from "../hooks/useGeolocation";
import { usePlanteles } from "../context/plantelesContext";
import { MapPin, Clock, LogIn, LogOut } from "lucide-react";
import MenuClient from "../menu/menuClient";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Swal from "sweetalert2";
import { FaRegClock } from "react-icons/fa";
import { getDistance } from 'geolib';

 


interface Checada {
  _id: string;
  hora: Date;
  tipo: string;
  latitud: number;
  longitud: number;
  empleado: {
    tipoHorario: {
      nombre: string;
      hora_entrada: string;
      hora_salida: string;
    };
  };
  plantel: string | { nombre: string };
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
  const [fechaSeleccionada, setFechaSeleccionada] = useState(() => {
    const hoy = new Date();
    return hoy.toISOString().split("T")[0];
  });
  const [horaActual, setHoraActual] = useState(new Date());
  const [tipoHorario, setTipoHorario] = useState<any>(null);
 const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
const horaEntrada = new Date(); // Aquí deberías asignar la hora de entrada real
horaEntrada.setHours(9);
horaEntrada.setMinutes(0);

horaEntrada.setHours(9);
horaEntrada.setMinutes(0);

const esTarde = horaActual > horaEntrada;

 useEffect(() => {
    const initCamera = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
        setStream(mediaStream);
      } catch (error) {
        console.error("No se pudo acceder a la cámara:", error);
      }
    };

    initCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

    const capturarFoto = (): Blob | null => {
    if (!canvasRef.current || !videoRef.current) return null;
    const canvas = canvasRef.current;
    const video = videoRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) return null;

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataURL = canvas.toDataURL("image/jpeg");

    // Convertir base64 a Blob
    const byteString = atob(dataURL.split(",")[1]);
    const mimeString = dataURL.split(",")[0].split(":")[1].split(";")[0];
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    return new Blob([ab], { type: mimeString });
  };

  useEffect(() => {
    getPlanteles();
  }, []);
useEffect(() => {
  if (latitude !== undefined && longitude !== undefined) {
    console.log("Latitud:", latitude);
    console.log("Longitud:", longitude);
  }
}, [latitude, longitude]);

  useEffect(() => {
    if (user?.tipoHorario) {
      setTipoHorario(user.tipoHorario);
    } else {
      setTipoHorario(null);
    }
  }, [user]);

  useEffect(() => {
    const interval = setInterval(() => setHoraActual(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchChecadas = async () => {
      if (!authLoading && isAuthenticated && empleadoId) {
        try {
          await obtenerChecadasEmpleado(empleadoId);
        } catch (err) {
          toast.error("Error al obtener las checadas.");
          console.error("Error al obtener checadas:", err);
        }
      }
    };
    fetchChecadas();
  }, [authLoading, isAuthenticated, empleadoId]);

  useEffect(() => {
    const filtradas = checadas.filter((checada: Checada) => {
      const fechaChecada = new Date(checada.hora).toISOString().split("T")[0];
      return fechaChecada === fechaSeleccionada;
    });
    setChecadasFiltradas(filtradas);
  }, [checadas, fechaSeleccionada]);


useEffect(() => {
  if (!latitude && !longitude && !geoError) {
    Swal.fire({
      title: "Permiso de ubicación requerido",
      text: "Activa tu ubicación o permite el acceso desde el navegador para poder registrar checadas.",
      icon: "info",
      confirmButtonText: "Ok",
      confirmButtonColor: "#3085d6",
    });
  }
}, [latitude, longitude, geoError]);

const [ubicacionConfirmada, setUbicacionConfirmada] = useState(false);

useEffect(() => {
  if (latitude && longitude && !ubicacionConfirmada) {
    Swal.fire({
      icon: "success",
      title: "Ubicación detectada",
      text: "Has permitido el acceso a tu ubicación correctamente.",
      confirmButtonColor: "#3085d6",
    });
    setUbicacionConfirmada(true);
  }
}, [latitude, longitude, ubicacionConfirmada]);


const handleRegistrarChecada = async () => {
  const yaRegistroEntrada = checadasFiltradas.some((checada) => checada.tipo === "entrada");
  const yaRegistroSalida = checadasFiltradas.some((checada) => checada.tipo === "salida");

  if (tipoChecada === "entrada" && yaRegistroEntrada) {
    return Swal.fire({
      icon: "warning",
      title: "Entrada ya registrada",
      text: "Ya registraste entrada el día de hoy.",
    });
  }
  if (tipoChecada === "salida" && yaRegistroSalida) {
    return Swal.fire({
      icon: "warning",
      title: "Salida ya registrada",
      text: "Ya registraste salida el día de hoy.",
    });
  }
  
  if (!latitude || !longitude) {
    return Swal.fire({
      icon: "warning",
      title: "Ubicación no detectada",
      text: "Debes permitir el acceso a la ubicación para registrar tu checada.",
    });
  }

  if (!empleadoId) {
    return Swal.fire({
      icon: "error",
      title: "Error",
      text: "ID de empleado inválido.",
    });
  }

  // Buscar el objeto completo del plantel por ID
  const plantelObjeto = planteles.find(p => p._id === selectedPlantel);

  if (!plantelObjeto || !plantelObjeto._id || !plantelObjeto.latitud || !plantelObjeto.longitud) {
    return Swal.fire({
      icon: "warning",
      title: "Plantel no válido",
      text: "Selecciona un plantel válido antes de registrar la checada.",
    });
  }

  if (!tipoHorario) {
    return Swal.fire({
      icon: "error",
      title: "Error",
      text: "No tienes un tipo de horario asignado.",
    });
  }

  // Logs para depuración
  console.log("Coordenadas usuario:", latitude, longitude);
  console.log("Coordenadas plantel:", plantelObjeto.latitud, plantelObjeto.longitud);

  // Validar que latitud y longitud del usuario y plantel sean números válidos
  const latUser = Number(latitude);
  const lngUser = Number(longitude);
  const latPlantel = Number(plantelObjeto.latitud);
  const lngPlantel = Number(plantelObjeto.longitud);

  if (
    isNaN(latUser) || isNaN(lngUser) ||
    isNaN(latPlantel) || isNaN(lngPlantel)
  ) {
    return Swal.fire({
      icon: "error",
      title: "Error en coordenadas",
      text: "Las coordenadas del usuario o del plantel no son válidas.",
    });
  }

  // Calcular distancia solo si coordenadas válidas
  const distancia = getDistance(
    { latitude: latUser, longitude: lngUser },
    { latitude: latPlantel, longitude: lngPlantel }
  );

  console.log("Distancia calculada (frontend):", distancia, "metros");

  if (distancia > 600) {
    return Swal.fire({
      icon: "warning",
      title: "Fuera del rango permitido",
      text: `Estás a ${distancia} metros del plantel. Activa el GPS o acércate más.`,
    });
  }


  const now = new Date();
  const horaActual = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  let esTarde = false;
  let esSalidaAntes = false;
  let mensajeFinal = "";

  if (tipoChecada === "entrada") {
    const [h, m] = tipoHorario.hora_entrada.split(":").map(Number);
    const horaEntrada = new Date(now);
    horaEntrada.setHours(h, m, 0, 0);
    const margenMinutos = 15;
    const horaLimite = new Date(horaEntrada.getTime() + margenMinutos * 60000);
    esTarde = now > horaLimite;
    mensajeFinal = esTarde
      ? `Entrada registrada a las ${horaActual}, entrada tarde.`
      : `Entrada registrada a las ${horaActual}, a tiempo.`;
  }

  if (tipoChecada === "salida") {
    const [h, m] = tipoHorario.hora_salida.split(":").map(Number);
    const horaSalida = new Date(now);
    horaSalida.setHours(h, m, 0, 0);
    esSalidaAntes = now < horaSalida;
    mensajeFinal = esSalidaAntes
      ? `Salida registrada a las ${horaActual}, antes del horario.`
      : `Salida registrada a las ${horaActual}, a tiempo.`;
  }

  try {
    const fotoBlob = await capturarFoto();
    if (!fotoBlob) {
      return Swal.fire({
        icon: "error",
        title: "Error de cámara",
        text: "No se pudo capturar la foto.",
      });
    }

    const formData = new FormData();
    console.log("empleadoId:", empleadoId);
console.log("empleadoId typeof:", typeof empleadoId);

formData.append("empleadoId", empleadoId._id);
    formData.append("tipo", tipoChecada);
    formData.append("latitud", latUser.toString());
    formData.append("longitud", lngUser.toString());
    formData.append("plantelId", plantelObjeto._id);
    formData.append("foto", fotoBlob, "checada.jpg");

    if (tipoChecada === "entrada") {
      formData.append("esTarde", esTarde.toString());
    }
    if (tipoChecada === "salida") {
      formData.append("esSalidaAntes", esSalidaAntes.toString());
    }

    await registrarChecada(formData);
    await obtenerChecadasEmpleado(empleadoId);

    Swal.fire({
      icon: "success",
      title: tipoChecada === "entrada" ? "Entrada registrada" : "Salida registrada",
      text: mensajeFinal,
    });

  } catch (err) {
    console.error("Error al registrar checada:", err);
    Swal.fire({
      icon: "error",
      title: "Error",
      text: "No se pudo registrar la checada.",
    });
  }
};









useEffect(() => {
  const yaRegistroEntrada = checadasFiltradas.some((checada) => checada.tipo === "entrada");
  const yaRegistroSalida = checadasFiltradas.some((checada) => checada.tipo === "salida");

  if (yaRegistroEntrada && !yaRegistroSalida) {
    setTipoChecada("salida");
  } else if (!yaRegistroEntrada) {
    setTipoChecada("entrada");
  }
}, [checadasFiltradas]);



  const colorClase =
    tipoChecada === "entrada"
      ? "bg-green-600 hover:bg-green-700"
      : "bg-red-600 hover:bg-red-700";

      
  return (
<div className="flex flex-col md:flex-row min-h-screen">
  <MenuClient />
<div className="flex-1 relative flex flex-col items-center justify-center bg-blue-100 p-6 overflow-hidden">

    <div className="w-full max-w-xl md:max-w-3xl relative z-10">

      <h1 className="text-3xl font-bold text-center mb-4 text-blue-900">
        Checador de Personal
      </h1>

      <div className="flex flex-col items-center justify-center mb-6 space-y-2">
        <FaRegClock className="w-16 h-16 animate-spin-slow text-blue-400 opacity-30" />
<div className="flex flex-col items-center justify-center mb-6 space-y-1">
  <div className="text-5xl font-semibold text-blue-900 bg-blue-100 px-10 py-3 rounded-lg shadow-md select-none">
    {horaActual.toLocaleTimeString()}
  </div>
</div>




      </div>

      {tipoHorario ? (
        <div className="text-center text-lg text-gray-600">
          <p>
            Tipo de Horario: <strong>{tipoHorario.nombre}</strong>
          </p>
          <p>
            Entrada:{" "}
            <strong>
              {tipoHorario.hora_entrada
                ? tipoHorario.hora_entrada
                : "No asignada"}
            </strong>{" "}
            | Salida:{" "}
            <strong>
              {tipoHorario.hora_salida ? tipoHorario.hora_salida : "No asignada"}
            </strong>
          </p>
        </div>
      ) : (
        <p className="text-center text-lg text-red-500">
          No tienes un tipo de horario asignado.
        </p>
      )}

      <div className="mt-10 max-w-3xl mx-auto">
        <div className="bg-white shadow-md rounded-xl p-6 border border-blue-100 space-y-6">
          <div className="flex flex-col sm:flex-row gap-6">
           <div className="flex-1">
  <label className="block text-gray-700 font-semibold mb-2 text-sm flex items-center gap-2">
    <Clock className="w-4 h-4 text-blue-500" /> Tipo de Checada
  </label>
  <div className={`w-full px-3 py-2 rounded-lg font-semibold ${tipoChecada === "entrada" ? "text-green-600 bg-green-100" : "text-red-600 bg-red-100"}`}>
    {tipoChecada === "entrada" ? "Entrada" : "Salida"}
  </div>
</div>


            <div className="flex-1">
              <label className="block text-gray-700 font-semibold mb-2 text-sm flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-500" /> Plantel
              </label>
             <select
                value={selectedPlantel}
                onChange={(e) => setSelectedPlantel(e.target.value)}
                className="w-full border border-blue-300 rounded-lg px-3 py-2 text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                <option value="">Selecciona un plantel</option>
                {planteles.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.nombre}
                  </option>
                ))}
              </select>

            </div>
          </div>
    <div className="mt-6 flex flex-col items-center justify-center gap-4">
 <div className="w-full max-w-md">
  <video
    ref={videoRef}
    autoPlay
    className="rounded-lg w-full aspect-video object-cover"
  />
  <canvas ref={canvasRef} style={{ display: "none" }} />
</div>




  {/* Canvas oculto */}
  <canvas ref={canvasRef} className="hidden" />
</div>

          <button
            onClick={handleRegistrarChecada}
            disabled={loading || !latitude || !longitude || !selectedPlantel}
            className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl text-white text-lg font-semibold shadow-md transition duration-300 ${
              loading ? "bg-gray-400 cursor-not-allowed" : colorClase
            }`}
          >
            {loading ? (
              <>
                <svg
                  className="animate-spin h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8H4z"
                  ></path>
                </svg>
                Registrando...
              </>
            ) : (
              <>
                {tipoChecada === "entrada" ? (
                  <>
                    <LogIn className="w-6 h-6" />
                    Checar entrada
                  </>
                ) : (
                  <>
                    <LogOut className="w-6 h-6" />
                    Checar salida
                  </>
                )}
              </>
            )}
          </button>

          {(geoError || error) && (
            <p className="text-red-600 text-center font-medium">{geoError || error}</p>
          )}
        </div>
      </div>

      <div className="mt-10 max-w-3xl mx-auto">
        <div className="bg-white shadow-md rounded-xl p-6 border border-blue-100">
          <div className="mb-6">
            <label className="block text-gray-700 font-semibold mb-2 text-sm">
              Seleccionar fecha:
            </label>
            <input
              type="date"
              value={fechaSeleccionada}
              onChange={(e) => setFechaSeleccionada(e.target.value)}
              className="w-full border border-blue-300 rounded-lg px-4 py-2 text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
   


          <h2 className="text-2xl font-bold text-blue-900 mb-4 text-center">
            Historial de Checadas
          </h2>

          <ul className="divide-y divide-blue-100 rounded-lg bg-blue-50">
            {checadasFiltradas.length === 0 ? (
              <li className="p-6 text-blue-500 text-center">No hay registros para esta fecha.</li>
            ) : (
              checadasFiltradas.map((checada) => (
                <li
                  key={checada._id}
                  className="flex justify-between items-center p-4 hover:bg-blue-100 transition"
                >
                  <div className="flex items-center gap-4">
                    {checada.tipo === "entrada" ? (
                      <LogIn className="text-green-500 w-6 h-6" />
                    ) : (
                      <LogOut className="text-red-500 w-6 h-6" />
                    )}
                    <div>
                      <p className="font-semibold text-blue-800">
                        {checada.tipo.charAt(0).toUpperCase() + checada.tipo.slice(1)}
                      </p>
                      <p className="text-sm text-blue-600">
                        {checada.plantel?.nombre || "Sin plantel"}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm text-blue-500 font-medium">
                    {new Date(checada.hora).toLocaleTimeString()}
                  </span>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  </div>
</div>

  );
};

export default ChecadaPage;
