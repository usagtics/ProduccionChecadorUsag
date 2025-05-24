import React from "react";
import { Link } from "react-router-dom";
import {
  HiChartPie,
  HiArrowSmRight,
  HiInbox,
  HiShoppingBag,
  HiTable,
  HiUser,
  HiViewBoards,
} from "react-icons/hi";

function MenuClient() {
  return (
    <aside className="w-72 h-screen bg-gradient-to-b from-blue-900 to-blue-600 text-white flex flex-col shadow-lg">
      <div className="px-6 py-8 flex flex-col gap-4">
        <Link
          to="/checadas"
          className="flex items-center gap-4 px-4 py-3 rounded-md hover:bg-blue-500 transition"
          aria-label="Ir a Checadas"
        >
          <HiChartPie className="text-2xl" />
          <span className="text-lg font-semibold">Checar</span>
          <HiArrowSmRight className="ml-auto text-xl" />
        </Link>


        <Link
          to="/profile"
          className="flex items-center gap-4 px-4 py-3 rounded-md hover:bg-blue-500 transition"
          aria-label="Ir a Perfil"
        >
          <HiUser className="text-2xl" />
          <span className="text-lg font-semibold">Perfil</span>
          <HiArrowSmRight className="ml-auto text-xl" />
        </Link>
      </div>
    </aside>
  );
}

export default MenuClient;
