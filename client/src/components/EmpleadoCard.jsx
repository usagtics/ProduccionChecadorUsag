import React, { useEffect, useState } from "react";
import { useEmployees } from "../context/EmpleadoContext"; 
import { Link } from "react-router-dom";
import EditIcon from '@mui/icons-material/Edit';  
import DeleteIcon from '@mui/icons-material/Delete';  

function EmployeeCard({ searchTerm }) {
  const { getEmployees, employees, deleteEmployee, updateEmployee } = useEmployees();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  useEffect(() => {
    getEmployees();
  }, [getEmployees]);

  // Filtrado de empleados basado en searchTerm
  const filteredEmployees = employees.filter((employee) =>
    [employee.name, employee.email, employee.role]
      .join(" ")
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentEmployees = filteredEmployees.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const handleTipoHorarioChange = (employeeId, tipoHorarioId) => {
    // Aquí actualizarías el tipoHorario del empleado
    const updatedEmployee = { tipoHorario: { _id: tipoHorarioId } };
    updateEmployee(employeeId, updatedEmployee);
  };

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Tabla con los empleados */}
      <div className="overflow-x-auto mb-6">
        <table className="min-w-full bg-zinc-300 text-dark shadow-md rounded-md">
          <thead className="bg-gray-100">
            <tr className="border-b border-zinc-500"> 
              <th className="py-2 px-4 text-left">Nombre</th>
              <th className="py-2 px-4 text-left">Email</th>
              <th className="py-2 px-4 text-left">Rol</th>
              <th className="py-2 px-4 text-left">Tipo de Horario</th>
              <th className="py-2 px-4 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {currentEmployees.length > 0 ? (
              currentEmployees.map((employee, index) => (
                <tr
                  key={employee._id}
                  className={`hover:bg-gray-50 transition-all ${index % 2 === 0 ? "bg-gray-50" : ""}`}
                >
                  <td className="py-2 px-4 border-t border-b border-gray-200">{employee.name}</td>
                  <td className="py-2 px-4 border-t border-b border-gray-200">{employee.email}</td>
                  <td className="py-2 px-4 border-t border-b border-gray-200">{employee.role}</td>
                  <td className="py-2 px-4 border-t border-b border-gray-200">
                    {employee.tipoHorario ? employee.tipoHorario.name : "No asignado"}
                    {/* Aquí puedes agregar un selector para cambiar el tipo de horario */}
                    <select 
                      onChange={(e) => handleTipoHorarioChange(employee._id, e.target.value)}
                      value={employee.tipoHorario ? employee.tipoHorario._id : ""}
                      className="ml-2 p-1 bg-gray-200 rounded"
                    >
                      <option value="">Seleccionar</option>
                      {/* Reemplaza esto por tus tipos de horario disponibles */}
                      <option value="1">Horario 1</option>
                      <option value="2">Horario 2</option>
                      <option value="3">Horario 3</option>
                    </select>
                  </td>
                  <td className="py-2 px-4 border-t border-b border-gray-200 text-center">
                    <div className="flex justify-center space-x-4">
                      <Link
                        to={`/employees/${employee._id}`}
                        className="text-blue-500 hover:text-blue-600 text-sm flex items-center"
                      >
                        <EditIcon className="mr-1" /> 
                      </Link>
                      <button
                        onClick={() => deleteEmployee(employee._id)}
                        className="text-red-500 hover:text-red-600 text-sm flex items-center"
                      >
                        <DeleteIcon className="mr-1" /> 
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center py-4 text-gray-500">
                  No se encontraron empleados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-4 space-x-2 items-center">
          <button
            onClick={goToPreviousPage}
            className="px-3 py-1 rounded-md text-gray-800 hover:bg-gray-300 disabled:opacity-50"
            disabled={currentPage === 1}
          >
            &lt;
          </button>
          
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
            <button
              key={pageNum}
              onClick={() => handlePageChange(pageNum)}
              className={`px-3 py-1 rounded-md ${currentPage === pageNum ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-800 hover:bg-gray-300"}`}
            >
              {pageNum}
            </button>
          ))}

          <button
            onClick={goToNextPage}
            className="px-3 py-1 rounded-md text-gray-800 hover:bg-gray-300 disabled:opacity-50"
            disabled={currentPage === totalPages}
          >
            &gt; 
          </button>
        </div>
      )}
    </div>
  );
}

export default EmployeeCard;
