import React from "react";
import { Link } from "react-router-dom";
import {
  HiArrowSmRight,
  HiChartPie,
  HiInbox,
  HiShoppingBag,
  HiTable,
  HiUser,
  HiViewBoards
} from "react-icons/hi";

function MenuClient() {
  return (
    <div className="w-68 h-screen bg-gradient-to-b from-blue-900 to-blue-400 text-white flex flex-col">
      <div className="px-4">
        <a
          href="#"
          className="flex items-center p-3 hover:bg-blue-400 rounded-md"
        >
          <HiChartPie className="mr-3 text-xl" />
          Dashboard
        </a>




 
      </div>
    </div>
  );
}

export default MenuClient;
