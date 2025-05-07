import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { isAuthenticated, logout, user } = useAuth();

  return (
    <nav className="bg-gradient-to-r from-blue-300 via-blue-500 to-blue-500 shadow-md py-4 px-6 flex items-center justify-between text-white">

      <Link
        to={isAuthenticated ? "/tasks" : "/"}
        className="text-2xl font-bold hover:text-yellow-200 transition"
      >
        USAG
      </Link>

      {/* Links */}
      <ul className="flex items-center gap-6 font-medium">
        {isAuthenticated ? (
          <>
            <li className="hidden md:block">
              Bienvenido,{" "}
              <span className="font-semibold text-yellow-200">{user?.name}</span>
            </li>
   
           {/*} <li>
              <Link
                to="/add-task"
                className="hover:text-yellow-200 transition duration-200"
              >
                Añadir tarea
              </Link>
            </li> */}

            <li>
              <button
                onClick={logout}
                className="bg-red-500 text-white px-4 py-1 rounded-md hover:bg-red-600 transition"
              >
                Cerrar sesión
              </button>
            </li>
          </>
        ) : (
          <>
      
          </>
        )}
      </ul>
    </nav>
  );
}

export default Navbar;
