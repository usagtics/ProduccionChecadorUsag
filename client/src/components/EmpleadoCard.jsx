import React, { useEffect, useState } from "react";
import { useEmployees } from "../context/EmpleadoContext";
import { Link } from "react-router-dom";
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

function EmployeeCard({ searchTerm }) {
  const { getEmployees, employees, deleteEmployee, updateEmployee } = useEmployees();
  const [tiposHorario, setTiposHorario] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;
  
  // OPTIMIZACIÓN: Define esto fuera o usa la variable directamente, pero así funciona bien.
  const API_URL = import.meta.env.VITE_API_URL || "https://api.checadorusag.com.mx/api";

  useEffect(() => {
    getEmployees();
    const fetchTiposHorario = async () => {
      try {
        const res = await fetch(`${API_URL}/tipohorarios`);
        const data = await res.json();
        setTiposHorario(data);
      } catch (error) {
        console.error("Error al cargar los tipos de horario:", error);
      }
    };
    fetchTiposHorario();
  }, [getEmployees]);

  const filteredEmployees = employees.filter((employee) =>
    [employee.name, employee.email, employee.role]
      .join(" ")
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentEmployees = filteredEmployees.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (page) => setCurrentPage(page);
  const goToPreviousPage = () => { if (currentPage > 1) setCurrentPage(currentPage - 1); };
  const goToNextPage = () => { if (currentPage < totalPages) setCurrentPage(currentPage + 1); };

  // --- CORRECCIÓN CLAVE AQUÍ ---
  // 1. Recibimos también el currentPlantelId
  const handleTipoHorarioChange = async (employeeId, tipoHorarioId, currentPlantelId) => {
    
    const updatedEmployee = { 
        tipoHorario: tipoHorarioId,
        plantel: currentPlantelId // 2. Lo incluimos en el envío para asegurar que no se pierda
    }; 
    
    await updateEmployee(employeeId, updatedEmployee);
    // Opcional: Refrescar la lista para ver cambios inmediatos si el contexto no lo hace automático
    // getEmployees(); 
  };

  return (
    <div>
      <table className="min-w-full bg-white text-gray-800 shadow-md rounded-md">
        <thead className="bg-gray-200">
          <tr className="border-b border-gray-300">
            {/* ... Encabezados igual que antes ... */}
            <th className="py-2 px-4 text-left">Nombre</th>
            <th className="py-2 px-4 text-left">Email</th>
            <th className="py-2 px-4 text-left">Rol</th>
            <th className="py-2 px-4 text-left">Departamento</th>
            <th className="py-2 px-4 text-left">Hora Entrada</th>
            <th className="py-2 px-4 text-left">Hora Salida</th>
            <th className="py-2 px-4 text-left">Plantel</th>
            <th className="py-2 px-4 text-center">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {currentEmployees.length > 0 ? (
            currentEmployees.map((employee, index) => {
              const tipoHorario = tiposHorario.find(t => t._id === employee.tipoHorario?._id);
              const plantelNombre = employee.plantel?.nombre || "No asignado";

              return (
                <tr key={employee._id} className={index % 2 === 0 ? "bg-gray-100" : "bg-white"}>
                  <td className="py-2 px-4 border-t border-b border-gray-200">{employee.name}</td>
                  <td className="py-2 px-4 border-t border-b border-gray-200">{employee.email}</td>
                  <td className="py-2 px-4 border-t border-b border-gray-200">{employee.role}</td>
                  <td className="py-2 px-4 border-t border-b border-gray-200">
                    
                    {/* --- CORRECCIÓN EN EL SELECT --- */}
                    <select
                      value={employee.tipoHorario ? employee.tipoHorario._id : ""}
                      // 3. Pasamos el ID del plantel actual como 3er argumento
                      // Usamos ?._id porque employee.plantel es un Objeto (por el populate)
                      onChange={(e) => handleTipoHorarioChange(
                          employee._id, 
                          e.target.value, 
                          employee.plantel?._id 
                      )}
                      className="px-2 py-1 border border-gray-300 rounded-md bg-white text-gray-800"
                    >
                      <option value="">Seleccionar Departamento</option>
                      {tiposHorario.map((tipo) => (
                        <option key={tipo._id} value={tipo._id}>
                          {tipo.nombre}
                        </option>
                      ))}
                    </select>

                  </td>
                  {/* ... Resto de columnas igual ... */}
                  <td className="py-2 px-4 border-t border-b border-gray-200">
                    {tipoHorario ? tipoHorario.hora_entrada : "No asignada"}
                  </td>
                  <td className="py-2 px-4 border-t border-b border-gray-200">
                    {tipoHorario ? tipoHorario.hora_salida : "No asignada"}
                  </td>
                  <td className="py-2 px-4 border-t border-b border-gray-200">{plantelNombre}</td>
                  <td className="py-2 px-4 border-t border-b border-gray-200 text-center">
                    <div className="flex justify-center space-x-4">
                      <Link
                        to={`/employees/${employee._id}`}
                        className="text-blue-500 hover:text-blue-600"
                      >
                        <EditIcon />
                      </Link>
                      <button
                        onClick={() => deleteEmployee(employee._id)}
                        className="text-red-500 hover:text-red-600"
                      >
                        <DeleteIcon />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan="8" className="text-center py-4 text-gray-500">
                No se encontraron empleados.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Paginación igual ... */}
      <div className="flex justify-center items-center space-x-4 mt-4">
        <button
          onClick={goToPreviousPage}
          disabled={currentPage === 1}
          className="px-3 py-2 bg-blue-500 text-white rounded-full hover:bg-blue-600"
        >
          <ChevronLeftIcon />
        </button>

        <span className="text-gray-800">{`${currentPage} / ${totalPages}`}</span>

        <button
          onClick={goToNextPage}
          disabled={currentPage === totalPages}
          className="px-3 py-2 bg-blue-500 text-white rounded-full hover:bg-blue-600"
        >
          <ChevronRightIcon />
        </button>
      </div>
    </div>
  );
}

export default EmployeeCard;