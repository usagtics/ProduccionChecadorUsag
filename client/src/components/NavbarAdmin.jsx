import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function NavbarAdmin() {
  const { isAuthenticated, logout, user } = useAuth();
  console.log("User desde NavbarAdmin:", user); 

  return (
    <nav className="bg-gradient-to-b from-blue-900 to-blue-400 text-white flex justify-between items-center py-4 px-8 shadow-md">
      <Link to={isAuthenticated ? "/employees" : "/"} className="flex items-center gap-3">
        <h1 className="text-2xl font-bold text-white">Admin Panel</h1>
        
      </Link>
      
      

      <ul className="flex gap-x-6 items-center text-white font-medium">
        {isAuthenticated ? (
          <>
              <li className="text-sm">
           <span className="font-semibold">{user?.username}</span>
              </li>
        
          
            <li>
              <button
                onClick={logout}
                className="text-red-300 hover:text-red-500"
              >
                Logout
              </button>
         
            </li>
            
          </>
        ) : (
          <>
          
            <li>
              <Link to="/login" className="hover:underline">Login</Link>
            </li>
            <li>
              <Link to="/register" className="hover:underline">Register</Link>
            </li>
            
          </>
        )}
      </ul>
    </nav>
  );
}

export default NavbarAdmin;
