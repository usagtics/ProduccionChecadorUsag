import React, { useState, useEffect, useMemo, useRef } from "react";
import { getReporteChecadasRequest } from "../../api/checadaReporte";
import { getPlantelesRequest } from "../../api/planteles"; 
import * as XLSX from "xlsx";
import MenuAdmin from "../../menu/menuAdmin";

// Iconos
import { 
  HiSearch, 
  HiDownload, 
  HiUser, 
  HiCheckCircle, 
  HiExclamationCircle, 
  HiXCircle,
  HiChevronDown,
  HiFilter
} from "react-icons/hi";

const ReporteChecadas = () => {
  const [checadas, setChecadas] = useState([]);
  const [planteles, setPlanteles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // ESTADOS BUSCADOR
  const [searchTerm, setSearchTerm] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedEmpleadoId, setSelectedEmpleadoId] = useState("");
  const searchContainerRef = useRef(null);

  // ESTADOS FILTROS
  const [filtroPlantel, setFiltroPlantel] = useState("");
  const [filtroFechaInicio, setFiltroFechaInicio] = useState("");
  const [filtroFechaFin, setFiltroFechaFin] = useState("");
  const [mostrarSoloFaltas, setMostrarSoloFaltas] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // --- CONFIGURACIÓN PARA PRODUCCIÓN ---
  // Usamos la misma URL para API y para Imágenes (suponiendo que están en el mismo dominio)
  const API_URL = "https://api.checadorusag.com.mx";
  const SERVER_URL = "https://api.checadorusag.com.mx"; 

  // Cierra dropdown al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Carga inicial de datos
  useEffect(() => {
    const cargarDatos = async () => {
        setLoading(true);
        setError(null);
        try {
            // 1. Cargar Checadas
            const resChecadas = await getReporteChecadasRequest();
            setChecadas(Array.isArray(resChecadas.data.checadas) ? resChecadas.data.checadas : []);

            // 2. Cargar Planteles para el filtro
            const resPlanteles = await getPlantelesRequest();
            setPlanteles(Array.isArray(resPlanteles.data) ? resPlanteles.data : []);

        } catch (error) {
            console.error("Error al cargar datos:", error);
            setError("Hubo un error al cargar la información. Intenta recargar.");
        } finally {
            setLoading(false);
        }
    };
    cargarDatos();
  }, []);

  // --- FILTRADO INTELIGENTE Y PROTEGIDO ---
  const checadasFiltradasGlobalmente = useMemo(() => {
    return checadas.filter(checada => {
        // 1. Protección contra fechas nulas o inválidas
        if (!checada.hora) return false;
        const fechaObj = new Date(checada.hora);
        if (isNaN(fechaObj.getTime())) return false;

        // 2. Filtro por Plantel
        if (filtroPlantel && checada.plantel?._id !== filtroPlantel) {
            return false;
        }

        // 3. Filtro por Fechas
        if (filtroFechaInicio || filtroFechaFin) {
            try {
                // Convertimos a YYYY-MM-DD para comparar strings correctamente
                const fechaChecadaStr = fechaObj.toISOString().split('T')[0];
                
                if (filtroFechaInicio && fechaChecadaStr < filtroFechaInicio) return false;
                if (filtroFechaFin && fechaChecadaStr > filtroFechaFin) return false;
            } catch (err) {
                return false;
            }
        }

        // 4. Filtro Solo Faltas
        if (mostrarSoloFaltas && checada.status !== 'Falta') {
            return false;
        }

        return true;
    });
  }, [checadas, filtroPlantel, filtroFechaInicio, filtroFechaFin, mostrarSoloFaltas]);


  const checadasPorEmpleado = useMemo(() => {
    return checadasFiltradasGlobalmente.reduce((acc, checada) => {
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
  }, [checadasFiltradasGlobalmente]);

  const empleados = useMemo(() => {
    return Object.entries(checadasPorEmpleado).map(([id, { empleado }]) => ({
      id,
      name: empleado?.name || "Empleado desconocido",
    }));
  }, [checadasPorEmpleado]);

  const empleadosFiltradosBuscador = useMemo(() => {
    if (!searchTerm) return empleados;
    return empleados.filter((emp) =>
      emp.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, empleados]);

  const empleadoSeleccionado = selectedEmpleadoId
    ? checadasPorEmpleado[selectedEmpleadoId]
    : null;

  const statsEmpleado = useMemo(() => {
    if (!empleadoSeleccionado) return { asistencias: 0, retardos: 0, faltas: 0 };
    
    let asistencias = 0;
    let retardos = 0;
    let faltas = 0;

    empleadoSeleccionado.checadas.forEach(c => {
        if (c.status === 'Asistencia' || (!c.tarde && !c.status)) asistencias++;
        if (c.status === 'Retardo' || (c.tarde && !c.status)) retardos++;
        if (c.status === 'Falta') faltas++;
    });

    return { asistencias, retardos, faltas };
  }, [empleadoSeleccionado]);


  const checadasPaginadas = useMemo(() => {
    if (!empleadoSeleccionado) return [];
    const startIndex = (currentPage - 1) * pageSize;
    return empleadoSeleccionado.checadas.slice(startIndex, startIndex + pageSize);
  }, [empleadoSeleccionado, currentPage]);

  const totalPages = empleadoSeleccionado
    ? Math.ceil(empleadoSeleccionado.checadas.length / pageSize)
    : 1;

  const getStatusColor = (status) => {
    switch (status) {
      case "Asistencia": return "bg-green-100 text-green-700 border border-green-200";
      case "Retardo": return "bg-yellow-100 text-yellow-700 border border-yellow-200";
      case "Falta": return "bg-red-100 text-red-700 border border-red-200";
      default: return "bg-gray-100 text-gray-600";
    }
  };

  const handleSelectEmpleado = (empleado) => {
    setSelectedEmpleadoId(empleado.id);
    setSearchTerm(empleado.name); 
    setIsDropdownOpen(false); 
    setCurrentPage(1);
  };

  // --- EXPORTAR A EXCEL (USANDO DATOS FILTRADOS) ---
  const exportarAExcel = () => {
    const checadasDelEmpleado = empleadoSeleccionado?.checadas || [];
    const datosParaExportar = checadasDelEmpleado.map((checada) => {
      const { empleado, tipo, hora, status, plantel } = checada;
      return {
        Nombre: empleado?.name || "Empleado desconocido",
        Plantel: plantel?.nombre || "N/A",
        Tipo: tipo,
        Hora: new Date(hora).toLocaleString("es-MX", {
          day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true,
        }),
        Estatus: status || (checada.tarde ? "Retardo" : "Asistencia"),
      };
    });
    const ws = XLSX.utils.json_to_sheet(datosParaExportar);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Checadas");
    const nombreArchivo = `reporte_individual_${new Date().toISOString().slice(0, 10)}.xlsx`;
    XLSX.writeFile(wb, nombreArchivo);
  };

  const exportarTodoAExcel = () => {
    const wb = XLSX.utils.book_new();
    // Usamos las checadas YA FILTRADAS
    Object.values(checadasPorEmpleado).forEach(({ empleado, checadas }) => {
      const datos = checadas.map((checada) => ({
        Nombre: empleado?.name || "Empleado desconocido",
        Plantel: checada.plantel?.nombre || "N/A",
        Tipo: checada.tipo,
        Hora: new Date(checada.hora).toLocaleString("es-MX", {
          day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true,
        }),
        Estatus: checada.status || (checada.tarde ? "Retardo" : "Asistencia"),
      }));
      const nombreEmpleado = (empleado?.name || "Desconocido").replace(/\s+/g, "_").toLowerCase().substring(0, 30);
      const ws = XLSX.utils.json_to_sheet(datos);
      XLSX.utils.book_append_sheet(wb, ws, nombreEmpleado);
    });
    XLSX.writeFile(wb, `reporte_filtrado_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <MenuAdmin />
      
      <div className="flex-1 ml-64 p-8 pt-24 overflow-y-auto h-screen">
        
        {/* ENCABEZADO */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Reportes de Asistencia</h1>
            <p className="text-gray-500 text-sm mt-1">Consulta y descarga el historial filtrado.</p>
          </div>
          <button
            onClick={exportarTodoAExcel}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg shadow-sm transition-all font-medium text-sm"
          >
            <HiDownload className="text-xl" />
            Descargar Reporte Actual
          </button>
        </div>

        {/* --- BARRA DE FILTROS --- */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 flex flex-wrap gap-4 items-end">
            
            {/* Filtro Plantel */}
            <div className="flex-1 min-w-[200px]">
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Filtrar por Plantel</label>
                <select
                    value={filtroPlantel}
                    onChange={(e) => {
                        setFiltroPlantel(e.target.value);
                        setSelectedEmpleadoId("");
                        setSearchTerm("");
                    }}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                >
                    <option value="">Todos los Planteles</option>
                    {planteles.map(p => (
                        <option key={p._id} value={p._id}>{p.nombre}</option>
                    ))}
                </select>
            </div>

            {/* Filtro Fechas */}
            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Desde</label>
                <input 
                    type="date"
                    value={filtroFechaInicio}
                    onChange={(e) => setFiltroFechaInicio(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
            </div>
            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Hasta</label>
                <input 
                    type="date"
                    value={filtroFechaFin}
                    onChange={(e) => setFiltroFechaFin(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
            </div>

            {/* Checkbox Solo Faltas */}
            <div className="flex items-center pb-2">
                <label className="inline-flex items-center cursor-pointer">
                    <input 
                        type="checkbox" 
                        checked={mostrarSoloFaltas}
                        onChange={(e) => {
                            setMostrarSoloFaltas(e.target.checked);
                            setSelectedEmpleadoId("");
                        }}
                        className="form-checkbox h-5 w-5 text-red-600 rounded border-gray-300 focus:ring-red-500" 
                    />
                    <span className="ml-2 text-sm text-gray-700 font-medium">Ver solo Faltas</span>
                </label>
            </div>

            {/* Botón Limpiar */}
            <div>
                <button 
                    onClick={() => {
                        setFiltroPlantel("");
                        setFiltroFechaInicio("");
                        setFiltroFechaFin("");
                        setMostrarSoloFaltas(false);
                        setSelectedEmpleadoId("");
                        setSearchTerm("");
                    }}
                    className="text-gray-500 hover:text-red-500 text-sm font-medium underline pb-2"
                >
                    Limpiar
                </button>
            </div>
        </div>

        {/* BUSCADOR DE EMPLEADOS */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
                Buscar Empleado {filtroPlantel ? "(en plantel seleccionado)" : ""}
            </label>
            <div className="relative" ref={searchContainerRef}>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <HiSearch className="text-gray-400 text-lg" />
                    </div>
                    <input
                        type="text"
                        className="block w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg leading-5 bg-gray-50 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-all"
                        placeholder="Escribe el nombre del empleado..."
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setIsDropdownOpen(true);
                            if(e.target.value === "") setSelectedEmpleadoId("");
                        }}
                        onFocus={() => setIsDropdownOpen(true)}
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                        <HiChevronDown className="text-gray-400" />
                    </div>
                </div>

                {isDropdownOpen && (
                    <div className="absolute z-10 mt-1 w-full bg-white shadow-lg max-h-60 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm">
                        {empleadosFiltradosBuscador.length === 0 ? (
                            <div className="cursor-default select-none relative py-2 px-4 text-gray-700">
                                {searchTerm ? "No se encontraron resultados." : "No hay datos con estos filtros."}
                            </div>
                        ) : (
                            empleadosFiltradosBuscador.map((emp) => (
                                <div
                                    key={emp.id}
                                    className="cursor-pointer hover:bg-blue-50 select-none relative py-2 pl-3 pr-9 border-b border-gray-50 last:border-0"
                                    onClick={() => handleSelectEmpleado(emp)}
                                >
                                    <div className="flex items-center">
                                        <span className="ml-2 block truncate font-medium text-gray-700">
                                            {emp.name}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </div>

        {/* RESULTADOS */}
        {loading ? (
           <div className="flex justify-center items-center h-64">
             <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
           </div>
        ) : error ? (
           <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded text-red-700">
               <p>{error}</p>
           </div>
        ) : empleadoSeleccionado ? (
          <div className="animate-fade-in-up">
            
            {/* TARJETAS ESTADÍSTICAS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-green-500 flex items-center justify-between">
                    <div>
                        <p className="text-gray-500 text-xs font-bold uppercase">Asistencias</p>
                        <p className="text-2xl font-bold text-gray-800">{statsEmpleado.asistencias}</p>
                    </div>
                    <HiCheckCircle className="text-green-500 text-3xl opacity-20" />
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-yellow-500 flex items-center justify-between">
                    <div>
                        <p className="text-gray-500 text-xs font-bold uppercase">Retardos</p>
                        <p className="text-2xl font-bold text-gray-800">{statsEmpleado.retardos}</p>
                    </div>
                    <HiExclamationCircle className="text-yellow-500 text-3xl opacity-20" />
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-red-500 flex items-center justify-between">
                    <div>
                        <p className="text-gray-500 text-xs font-bold uppercase">Faltas</p>
                        <p className="text-2xl font-bold text-gray-800">{statsEmpleado.faltas}</p>
                    </div>
                    <HiXCircle className="text-red-500 text-3xl opacity-20" />
                </div>
            </div>

            {/* TABLA DETALLADA */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                    <h3 className="font-bold text-gray-700">Historial Detallado</h3>
                    <button onClick={exportarAExcel} className="text-sm text-green-600 hover:text-green-800 font-medium hover:underline">
                        Descargar Excel Individual
                    </button>
                </div>
                
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-600">
                        <thead className="bg-gray-100 text-xs uppercase text-gray-500 font-semibold">
                            <tr>
                                <th className="px-6 py-3">Fecha / Hora</th>
                                <th className="px-6 py-3">Plantel</th>
                                <th className="px-6 py-3 text-center">Tipo</th>
                                <th className="px-6 py-3 text-center">Estatus</th>
                                <th className="px-6 py-3 text-center">Evidencia</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {checadasPaginadas.map((c) => (
                                <tr key={c._id} className="hover:bg-blue-50 transition-colors">
                                    <td className="px-6 py-3">
                                        <div className="font-medium text-gray-800">
                                            {new Date(c.hora).toLocaleDateString("es-MX", { weekday: 'short', day: 'numeric', month: 'short' })}
                                        </div>
                                        <div className="text-xs text-gray-400">
                                            {new Date(c.hora).toLocaleTimeString("es-MX", { hour: '2-digit', minute:'2-digit', hour12: true })}
                                        </div>
                                    </td>
                                    <td className="px-6 py-3">{c.plantel?.nombre || "N/A"}</td>
                                    <td className="px-6 py-3 text-center">
                                        <span className={`px-2 py-1 rounded text-xs font-bold ${c.tipo === 'entrada' ? 'text-blue-600 bg-blue-100' : 'text-orange-600 bg-orange-100'}`}>
                                            {c.tipo.toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="px-6 py-3 text-center">
                                         <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(c.status || (c.tarde ? "Retardo" : "Asistencia"))}`}>
                                            {c.status || (c.tarde ? "Retardo" : "Asistencia")}
                                        </span>
                                    </td>
                                    <td className="px-6 py-3 flex justify-center">
                                        {c.fotoUrl ? (
                                            /* 👇 URL DE FOTO CORREGIDA */
                                            <a href={`${SERVER_URL}${c.fotoUrl}`} target="_blank" rel="noreferrer">
                                                                                          <img 
    src={`${SERVER_URL}${c.fotoUrl}`} 
    alt="Evidencia" 
    className="w-8 h-8 rounded-full border border-gray-300 hover:scale-150 transition-transform cursor-pointer object-cover bg-gray-200"
    onError={(e) => { 
        e.target.onerror = null; // Evita bucles infinitos
        // Si la foto falla, cargamos un avatar con sus iniciales
        e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(c.empleado?.name || 'U')}&background=random&color=fff&size=128`; 
    }}
/>
                                            </a>
                                        ) : (
                                            <span className="text-gray-300">-</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* PAGINACIÓN */}
                {totalPages > 1 && (
                    <div className="px-6 py-4 flex justify-between items-center border-t border-gray-100 bg-gray-50">
                        <button
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(p => p - 1)}
                            className="text-sm text-gray-600 hover:text-blue-600 disabled:opacity-30 disabled:hover:text-gray-600 font-medium"
                        >
                            &larr; Anterior
                        </button>
                        <span className="text-xs text-gray-400">Página {currentPage} de {totalPages}</span>
                        <button
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage(p => p + 1)}
                            className="text-sm text-gray-600 hover:text-blue-600 disabled:opacity-30 disabled:hover:text-gray-600 font-medium"
                        >
                            Siguiente &rarr;
                        </button>
                    </div>
                )}
            </div>

          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-96 bg-white border border-dashed border-gray-300 rounded-xl">
             <div className="bg-blue-50 p-4 rounded-full mb-4">
                <HiUser className="text-4xl text-blue-400" />
             </div>
             <h3 className="text-lg font-medium text-gray-900">Selecciona un empleado</h3>
             <p className="text-gray-500 max-w-sm text-center mt-1">
                Usa el buscador y filtros de arriba para ver el historial detallado.
             </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReporteChecadas;