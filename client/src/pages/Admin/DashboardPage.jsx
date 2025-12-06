import React, { useEffect, useState, useMemo } from "react";
import { useChecadas } from "../../context/checadasContext";
import { usePlanteles } from "../../context/plantelesContext";
import { useEmployees } from '../../context/EmpleadoContext';
import MenuAdmin from "../../menu/menuAdmin";

// ChartJS Imports
import { 
  Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, 
  LinearScale, BarElement, Title 
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2'; 
import { HiFilter, HiDownload } from "react-icons/hi";
import { FaBuilding, FaSpinner } from "react-icons/fa"; 

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

// --- COMPONENTES UI (Idealmente mover a archivos separados) ---

const DashboardCard = ({ title, count, icon, colorIcon, borderColor }) => (
  <div className={`bg-white rounded-lg shadow-md p-6 border-l-4 ${borderColor} flex justify-between items-center transition-transform hover:scale-105 duration-200`}>
    <div>
      <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">{title}</p>
      <h2 className="text-3xl font-extrabold text-gray-800">{count}</h2>
    </div>
    <div className={`p-3 rounded-full ${colorIcon} bg-opacity-10`}>
       <i className={`fas ${icon} text-2xl ${colorIcon.replace('bg-', 'text-')}`}></i>
    </div>
  </div>
);

// --- 2. COMPONENTE WIDGET "TOP INFRACTORES" (Texto Corregido) ---
const TopOffendersWidget = ({ data = [] }) => (
  <div className="bg-white rounded-lg shadow-md p-6 h-full flex flex-col">
    {/* CAMBIO 1: El título ahora dice Faltas/Retardos */}
    <h3 className="text-gray-700 font-bold mb-4 text-sm uppercase flex items-center gap-2 border-b border-gray-100 pb-2">
      <i className="fas fa-exclamation-triangle text-orange-500"></i> Mayor Incidencia (Faltas/Retardos)
    </h3>
    
    <div className="space-y-3 flex-1 overflow-y-auto max-h-[300px]">
      {data && data.length > 0 ? (
        data.map((item, index) => (
          <div key={index} className="flex justify-between items-center border-b border-gray-100 pb-2 last:border-0 hover:bg-gray-50 p-1 rounded transition-colors">
            <div className="flex items-center gap-3">
              {/* Ranking Number */}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-sm
                  ${index === 0 ? 'bg-yellow-500 ring-2 ring-yellow-200' : 
                    index === 1 ? 'bg-gray-400' : 
                    index === 2 ? 'bg-orange-400' : 'bg-blue-100 text-blue-600'}`}>
                 {index + 1}
              </div>
              
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-gray-700">
                  {/* Nombre y Apellidos */}
                  {item.nombre} {item.apellidos} 
                </span>
                <span className="text-xs text-gray-400">{item.departamento || 'General'}</span>
              </div>
            </div>

            {/* CAMBIO 2: La etiqueta ahora dice "Incidencias" en lugar de Retardos */}
            <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded border border-red-100">
              {item.total} Incidencias
            </span>
          </div>
        ))
      ) : (
        /* Estado Vacío */
        <div className="h-full flex flex-col items-center justify-center text-gray-400 text-sm italic py-8">
          <i className="fas fa-check-circle text-4xl mb-3 text-green-100"></i>
          <p>¡Excelente! Sin incidencias registradas.</p>
        </div>
      )}
    </div>
  </div>
);

function DashboardPage() {
  const { employees, getEmployees } = useEmployees();
  const { planteles, getPlanteles } = usePlanteles();
  const { stats, obtenerEstadisticas } = useChecadas();
  
  const [loading, setLoading] = useState(false);

  // MEJORA: Obtener fecha local correctamente (Formato YYYY-MM-DD)
  const getLocalDate = () => {
    const d = new Date();
    return new Date(d.getTime() - (d.getTimezoneOffset() * 60000))
      .toISOString()
      .split("T")[0];
  };

  const hoy = getLocalDate();
  const [fechaInicio, setFechaInicio] = useState(hoy);
  const [fechaFin, setFechaFin] = useState(hoy);

  useEffect(() => {
    const cargarDatos = async () => {
        setLoading(true);
        try {
            // Usamos Promise.all para cargar todo en paralelo
            await Promise.all([
                getEmployees(),
                getPlanteles(),
                obtenerEstadisticas({ fechaInicio: hoy, fechaFin: hoy })
            ]);
        } catch (error) {
            console.error("Error cargando dashboard:", error);
        } finally {
            setLoading(false);
        }
    };
    cargarDatos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Solo al montar

  const handleFiltrar = async () => {
    setLoading(true);
    await obtenerEstadisticas({ fechaInicio, fechaFin });
    setLoading(false);
  };

  // MEJORA: useMemo para evitar re-calculos de gráficas
  const dataDoughnut = useMemo(() => ({
    labels: ['Asistencias', 'Retardos', 'Faltas'],
    datasets: [{
        label: '# Registros',
        data: [stats.asistencias || 0, stats.retardos || 0, stats.faltas || 0], // Fallback a 0
        backgroundColor: ['#22c55e', '#eab308', '#ef4444'],
        hoverOffset: 4
      }]
  }), [stats]);

  const dataBar = useMemo(() => {
      const labels = stats.porMes ? stats.porMes.map(d => d.mes) : [];
      const data = stats.porMes ? stats.porMes.map(d => d.total) : [];
      return {
        labels,
        datasets: [{
            label: 'Total Checadas',
            data: data,
            backgroundColor: 'rgba(59, 130, 246, 0.8)',
            borderRadius: 4, // Bordes redondeados en las barras (Moderno)
        }]
      };
  }, [stats]);

  const optionsBar = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }, // Ocultamos leyenda si solo hay 1 dataset
      title: { display: true, text: 'Tendencia de Asistencia' },
    },
    scales: {
        y: { beginAtZero: true, grid: { borderDash: [2, 4] } }, // Grid punteado (más limpio)
        x: { grid: { display: false } }
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans">
      <MenuAdmin />
      
      {/* MEJORA: Layout dinámico (w-full en móviles, ml-64 en desktop) */}
      <div className="flex-1 p-4 md:p-8 md:ml-64 transition-all"> 
        
        {/* Encabezado */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div>
                <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">Panel de Control</h1>
                <p className="text-gray-500 text-sm mt-1">Visión general del rendimiento de asistencia.</p>
            </div>

            {/* Filtros */}
            <div className="bg-white p-2 rounded-lg shadow-sm border border-gray-100 flex flex-wrap items-center gap-2">
                <input type="date" value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} className="text-sm border-gray-200 rounded-md focus:ring-blue-500 focus:border-blue-500" />
                <span className="text-gray-400">-</span>
                <input type="date" value={fechaFin} onChange={(e) => setFechaFin(e.target.value)} className="text-sm border-gray-200 rounded-md focus:ring-blue-500 focus:border-blue-500" />
                
                <button onClick={handleFiltrar} disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition-colors disabled:opacity-50">
                    {loading ? <FaSpinner className="animate-spin"/> : <HiFilter />} 
                    <span className="hidden sm:inline">Filtrar</span>
                </button>
                
                {/* Botón Innovador: Exportar (Mock) */}
                <button className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 rounded-md text-sm font-medium" title="Exportar Reporte">
                    <HiDownload className="text-lg"/>
                </button>
            </div>
        </div>

        {/* LOADING STATE OVERLAY (Opcional) o condicional */}
        {loading && (
            <div className="fixed top-4 right-4 bg-blue-600 text-white px-4 py-2 rounded-full shadow-lg z-50 flex items-center gap-2 text-sm animate-pulse">
                <FaSpinner className="animate-spin"/> Actualizando datos...
            </div>
        )}

        {/* KPI CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <DashboardCard title="ASISTENCIAS" count={stats.asistencias || 0} icon="fa-calendar-check" colorIcon="bg-green-500" borderColor="border-green-500" />
            <DashboardCard title="RETARDOS" count={stats.retardos || 0} icon="fa-clock" colorIcon="bg-yellow-500" borderColor="border-yellow-500" />
            <DashboardCard title="FALTAS" count={stats.faltas || 0} icon="fa-times-circle" colorIcon="bg-red-500" borderColor="border-red-500" />
            <DashboardCard title="EMPLEADOS ACTIVOS" count={employees.length || 0} icon="fa-users" colorIcon="bg-purple-500" borderColor="border-purple-500" />
        </div>

        {/* CONTENIDO PRINCIPAL */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* IZQUIERDA: Gráfica Histórica + Tabla */}
            <div className="lg:col-span-2 space-y-6">
                {/* Gráfica de Barras Mejorada */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="h-72 w-full">
                        <Bar options={optionsBar} data={dataBar} />
                    </div>
                </div>

                {/* Tabla Desglose */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-5 border-b border-gray-100 flex justify-between items-center">
                        <h2 className="text-lg font-bold text-gray-800">Desglose por Plantel</h2>
                        <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-full font-medium">
                            {stats.porPlantel?.length || 0} Planteles
                        </span>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-500">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3">Plantel</th>
                                    <th className="px-6 py-3 text-center text-green-600">Asistencias</th>
                                    <th className="px-6 py-3 text-center text-yellow-600">Retardos</th>
                                    <th className="px-6 py-3 text-center text-red-600">Faltas</th>
                                </tr>
                            </thead>
                            <tbody>
                                {stats.porPlantel && stats.porPlantel.map((item, index) => (
                                    <tr key={index} className="bg-white border-b hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 font-medium text-gray-900 flex items-center gap-2">
                                            <FaBuilding className="text-blue-400" />
                                            {item.nombre}
                                        </td>
                                        <td className="px-6 py-4 text-center font-bold text-gray-800">{item.asistencias}</td>
                                        <td className="px-6 py-4 text-center font-bold text-gray-800">{item.retardos}</td>
                                        <td className="px-6 py-4 text-center font-bold text-gray-800">{item.faltas}</td>
                                    </tr>
                                ))}
                                {(!stats.porPlantel || stats.porPlantel.length === 0) && (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-8 text-center text-gray-400">
                                            No hay datos disponibles para el rango seleccionado.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* DERECHA: Dona + Widget Innovador */}
            <div className="lg:col-span-1 space-y-6">
                
                {/* Gráfica Dona */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col items-center">
                    <h3 className="text-gray-800 font-bold mb-6 text-base w-full text-left">Distribución Global</h3>
                    <div className="w-full max-w-[240px] relative">
                        <Doughnut data={dataDoughnut} options={{ cutout: '70%' }} />
                        {/* Texto central en la dona (Innovador) */}
                        <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                            <span className="text-3xl font-bold text-gray-800">
                                {(stats.asistencias || 0) + (stats.retardos || 0) + (stats.faltas || 0)}
                            </span>
                            <span className="text-xs text-gray-400 uppercase">Total</span>
                        </div>
                    </div>
                </div>

                {/* Widget de Top Infractores (Nuevo) */}
<TopOffendersWidget data={stats.topRetardos || []} /> 
            </div>

        </div>
      </div>
    </div>
  );
}

export default DashboardPage;