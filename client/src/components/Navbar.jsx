import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import usaggLogo from "../assets/usagg.png"; // Ajusta la ruta si es diferente

function Navbar() {
  const { isAuthenticated, logout, user } = useAuth();

  return (
    <nav className="bg-gradient-to-r from-blue-400 via-blue-600 to-blue-900 shadow-lg py-4 px-8 flex items-center justify-between text-white font-sans">
      <Link className="flex items-center space-x-3 hover:opacity-90 transition">
        <img
          src={usaggLogo}
          alt="USAGG Logo"
          className="w-20 h-10 shadow-md object-cover"
        />
        <div className="text-1xl font-extrabold text-white-900 tracking-tight drop-shadow-md">
          Universidad San Andrés de Guanajuato
        </div>
      </Link>

      <ul className="hidden md:flex items-center gap-8 text-base font-medium">
        {isAuthenticated ? (
          <>
            <li>
              Bienvenido,{" "}
              <span className="font-semibold">{user?.name}</span>
            </li>
            <li>
              <button
                onClick={logout}
                className="bg-white text-blue-700 hover:bg-blue-100 transition rounded-md px-5 py-2 shadow-md font-semibold"
                aria-label="Cerrar sesión"
              >
                Cerrar sesión
              </button>
            </li>
          </>
        ) : (
          <>
            {/* Aquí puedes añadir botones de Login/Registro */}
          </>
        )}
      </ul>
    </nav>
  );
}

export default Navbar;
