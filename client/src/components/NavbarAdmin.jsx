import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import usaggLogo from "../assets/usagg.png";

function Navbar() {
  const { isAuthenticated, logout, user } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const getInitial = (name) => {
    return name ? name.charAt(0).toUpperCase() : "U";
  };

  return (
    <nav className="bg-gradient-to-r from-blue-500 via-blue-700 to-blue-900 shadow-2xl text-white font-sans sticky top-0 z-50 border-b border-blue-400/30">
      
      {/* CAMBIO 1: 'w-full' para ocupar todo el ancho y 'px-4 md:px-8' 
         para reducir los márgenes laterales en escritorio.
      */}
      <div className="w-full px-4 md:px-8"> 
        <div className="flex items-center justify-between h-24"> {/* Aumenté un poco la altura de la barra a h-24 */}
          
          {/* --- LOGO MÁS GRANDE --- */}
          <Link to="/" className="flex items-center gap-4 group hover:opacity-95 transition duration-300">
            {/* Contenedor blanco más grande */}
            <div className="bg-white p-2 rounded-xl shadow-lg transform group-hover:scale-105 transition duration-300">
              <img
                src={usaggLogo}
                alt="USAGG Logo"
                // CAMBIO 2: Clases de tamaño aumentadas (h-16 en desktop)
                className="h-10 w-auto md:h-16 object-contain" 
              />
            </div>
            
            <div className="flex flex-col justify-center">
              <span className="text-xs sm:text-sm font-bold tracking-wider text-blue-100 uppercase">
                Universidad
              </span>
              <span className="text-sm sm:text-xl md:text-2xl font-extrabold tracking-tight text-white drop-shadow-md leading-none">
                San Andrés de Guanajuato
              </span>
            </div>
          </Link>

          {/* --- MENÚ DE ESCRITORIO --- */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-center space-x-6">
              {isAuthenticated ? (
                <>
                  {/* Tarjeta de Usuario */}
                  <div className="flex items-center gap-3 bg-blue-800/40 border border-blue-400/30 py-2 px-5 rounded-full backdrop-blur-sm shadow-inner transition hover:bg-blue-800/60">
                    <div className="relative">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-yellow-400 to-blue-500 flex items-center justify-center shadow-md">
                        <span className="text-white font-bold text-lg shadow-sm">
                          {getInitial(user?.name)}
                        </span>
                      </div>
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-blue-900 rounded-full animate-pulse"></div>
                    </div>

                    <div className="flex flex-col">
                      <span className="text-[10px] uppercase tracking-widest text-blue-200 font-semibold">
                        Bienvenid@
                      </span>
                      {/* CAMBIO 3: Nombre completo y whitespace-nowrap para que no se corte */}
                      <span className="text-sm md:text-base font-bold text-white leading-none whitespace-nowrap max-w-[200px] truncate">
                        {user?.name} 
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={logout}
                    className="bg-white text-blue-700 hover:bg-blue-50 hover:text-blue-800 transition-all duration-300 rounded-full px-6 py-2 shadow-lg hover:shadow-xl font-bold text-sm border-2 border-transparent hover:border-blue-200 transform hover:-translate-y-0.5"
                  >
                    Salir
                  </button>
                </>
              ) : (
                <></>
              )}
            </div>
          </div>

          {/* --- BOTÓN HAMBURGUESA --- */}
          <div className="-mr-2 flex md:hidden">
            <button
              onClick={toggleMenu}
              type="button"
              className="inline-flex items-center justify-center p-2 rounded-md text-blue-100 hover:text-white hover:bg-blue-800 focus:outline-none transition"
            >
              <span className="sr-only">Abrir menú</span>
              {!isMenuOpen ? (
                <svg className="block h-8 w-8" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              ) : (
                <svg className="block h-8 w-8" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* --- MENÚ MÓVIL --- */}
      {isMenuOpen && (
        <div className="md:hidden bg-gradient-to-b from-blue-800 to-blue-900 shadow-inner border-t border-blue-700" id="mobile-menu">
          <div className="px-4 pt-4 pb-6 space-y-4">
            {isAuthenticated ? (
              <div className="flex flex-col items-center gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-yellow-400 to-blue-500 flex items-center justify-center shadow-lg mb-2">
                    <span className="text-3xl font-bold text-white">{getInitial(user?.name)}</span>
                  </div>
                  <span className="text-blue-200 text-sm">Hola,</span>
                  <span className="text-xl font-bold text-white text-center px-2">{user?.name}</span>
                </div>

                <div className="w-full border-t border-blue-700 my-1"></div>

                <button
                  onClick={() => { logout(); setIsMenuOpen(false); }}
                  className="w-full bg-red-500/90 hover:bg-red-600 text-white transition rounded-lg px-5 py-3 shadow-md font-semibold flex items-center justify-center gap-2"
                >
                  Cerrar sesión
                </button>
              </div>
            ) : (
               <div className="text-center text-white p-4">Inicia sesión</div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;