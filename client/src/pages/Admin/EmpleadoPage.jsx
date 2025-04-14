import React, { useEffect, useState } from "react";
import { useEmployees } from "../../context/EmpleadoContext";
import EmployeeCard from "../../components/EmpleadoCard";
import MenuAdmin from "../../menu/menuAdmin";
import AddIcon from "@mui/icons-material/Add";
import { Link } from "react-router-dom";

function EmployeePage() {
  const { getEmployees, employees } = useEmployees();
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    getEmployees();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  

  return (
    <div className="flex h-screen">
      {/* Menú de administración */}
      <MenuAdmin />

      {/* Contenido principal */}
      <div className="flex-1 p-6 bg-gray-100 overflow-y-auto">
        {/* Botón arriba de la tabla */}
        <div className="flex justify-center mb-4">
          <Link
            to="/add-employee"
            className="flex items-center gap-3 py-3 bg-gradient-to-r from-blue-900 to-blue-400 px-8 text-white rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            <AddIcon fontSize="small" className="opacity-80" />
            <span className="text-sm font-semibold tracking-wide">Agregar Empleado</span>
          </Link>
        </div>

        {/* Buscador */}
        <div className="mb-6 flex justify-end">
          <div className="relative w-full max-w-md">
            <input
              type="text"
              placeholder="Buscar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-400 transition-all shadow-sm"
            />
            <span className="absolute inset-y-0 left-3 flex items-center text-gray-400">
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 103 10.5a7.5 7.5 0 0013.15 6.15z"
                />
              </svg>
            </span>
          </div>
        </div>

      
        <EmployeeCard searchTerm={searchTerm} />
      </div>
    </div>
  );
}

export default EmployeePage;
