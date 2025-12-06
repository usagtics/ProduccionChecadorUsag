import React from "react";
import { Link } from "react-router-dom";
import {
  HiChartPie, 
  HiUser,
  HiOfficeBuilding, 
  HiLibrary,        
  HiDocumentReport  
} from "react-icons/hi";

function MenuAdmin() {
  return (
    // CAMBIOS AQUI:
    // 1. 'top-16': Baja el menú 64px (4rem) para respetar el Navbar de arriba.
    // 2. 'h-[calc(100vh-4rem)]': Resta esos 64px a la altura total.
    // 3. 'z-40': Un nivel de capa seguro.
    <div className="fixed top-16 left-0 w-64 h-[calc(100vh-4rem)] bg-gradient-to-b from-blue-900 to-blue-400 text-white flex flex-col z-40 overflow-y-auto shadow-xl">
      
      {/* Eliminé el título "USAG Admin" interno para que no choque con el de arriba */}
      
      <div className="px-4 py-6 space-y-2">
        
        {/* --- 1. DASHBOARD --- */}
        <Link
          to="/dashboard"
          className="flex items-center p-3 hover:bg-blue-500 rounded-md transition-colors"
        >
          <HiChartPie className="mr-3 text-xl" />
          Dashboard
        </Link>

        {/* --- 2. EMPLEADOS --- */}
        <Link
          to="/employees"
          className="flex items-center p-3 hover:bg-blue-500 rounded-md transition-colors"
        >
          <HiUser className="mr-3 text-xl" />
          Empleados
        </Link>

        {/* --- 3. DEPARTAMENTOS --- */}
        <Link
          to="/tipo-horarios"
          className="flex items-center p-3 hover:bg-blue-500 rounded-md transition-colors"
        >
          <HiOfficeBuilding className="mr-3 text-xl" />
          Departamentos
        </Link>

        {/* --- 4. PLANTELES --- */}
        <Link
          to="/planteles"
          className="flex items-center p-3 hover:bg-blue-500 rounded-md transition-colors"
        >
          <HiLibrary className="mr-3 text-xl" />
          Planteles
        </Link>

        {/* --- 5. REPORTES --- */}
        <Link
          to="/reporte-checadas"
          className="flex items-center p-3 hover:bg-blue-500 rounded-md transition-colors"
        >
          <HiDocumentReport className="mr-3 text-xl" />
          Reportes
        </Link>

      </div>
    </div>
  );
}

export default MenuAdmin;