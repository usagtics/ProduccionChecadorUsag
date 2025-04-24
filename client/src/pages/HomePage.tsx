import React from "react";
import { Link } from "react-router-dom";
import leonImg from "../assets/leon.png";

function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex items-center justify-center px-4">
      <div className="relative w-full max-w-6xl bg-gradient-to-r from-gray-900 to-blue-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row items-center">

        <div className="w-full md:w-1/2 p-10 md:p-16 text-white space-y-6 z-10">
         
          <h2 className="text-3xl font-bold">USAG</h2>
          <p className="text-gray-300">
          Colegio de San Andrés de Guanajuato tiene la finalidad de conservar, incrementar y transmitir el conocimiento y la cultura a través de la formación de profesionistas, docentes e investigadores, impulsando la práctica de la investigación científica.          </p>

     
          <div className="flex flex-col sm:flex-row justify-center gap-4 pt-6">
            <Link
              to="/login"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl text-lg font-semibold shadow-md transition"
            >
              Iniciar Sesión
            </Link>
            <Link
              to="/register"
              className="bg-white border-2 border-blue-600 text-blue-600 hover:bg-blue-50 px-6 py-3 rounded-xl text-lg font-semibold transition"
            >
              Registrarse
            </Link>
          </div>
        </div>

        <div className="w-full md:w-1/2 hidden md:block relative">
          <div className="absolute inset-0 z-0 bg-gradient-to-t from-blue-600/40 to-transparent rounded-bl-[80px] rounded-tl-[80px]"></div>
          <div className="w-full h-full overflow-hidden rounded-bl-[80px] rounded-tl-[80px] z-10 relative">
            <img
              src={leonImg}
              alt="Imagen decorativa"
              className="object-cover w-full h-full"
            />
          </div>
        </div>

      </div>
    </div>
  );
}

export default HomePage;
