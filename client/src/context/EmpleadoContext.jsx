import React, { createContext, useContext, useState, useCallback } from "react";
import {
  createEmployeeRequest,
  getEmployeesRequest,
  deleteEmployeeRequest,
  getEmployeeRequest,
  updateEmployeeRequest
} from "../api/empleados";

const EmployeeContext = createContext();

export const useEmployees = () => {
  const context = useContext(EmployeeContext);
  if (!context) {
    throw new Error("useEmployees must be used within an EmployeeProvider");
  }
  return context;
};

export function EmployeeProvider({ children }) {
  const [employees, setEmployees] = useState([]);
  const [currentEmployee, setCurrentEmployee] = useState(null); // Opcional

  const getEmployees = useCallback(async () => {
    try {
      const res = await getEmployeesRequest();
      setEmployees(res.data);
    } catch (error) {
      console.error("Error al obtener empleados:", error);
    }
  }, []);

  const createEmployee = async (employee) => {
    try {
      const res = await createEmployeeRequest(employee);
      console.log("Empleado creado:", res.data);
      await getEmployees(); // ✅ Refresca la lista tras crear
    } catch (error) {
      console.error("Error al crear empleado:", error);
      throw error; // Re-lanzar para capturarlo en el componente
    }
  };

  const deleteEmployee = async (id) => {
    try {
      const res = await deleteEmployeeRequest(id);
      if (res.status === 204) {
        setEmployees((prev) => prev.filter((employee) => employee._id !== id));
      }
    } catch (error) {
      console.error("Error al eliminar empleado:", error);
    }
  };

  const getEmployee = async (id) => {
    try {
      const res = await getEmployeeRequest(id);
      setCurrentEmployee(res.data); // Opcional, por si lo quieres guardar
      return res.data;
    } catch (error) {
      console.error("No se encontró el empleado o hubo un error:", error);
    }
  };

  const updateEmployee = async (id, employee) => {
    try {
      const res = await updateEmployeeRequest(id, employee);
      console.log("Empleado actualizado:", res.data);
      await getEmployees(); // ✅ Refresca la lista tras actualizar
    } catch (error) {
      console.error("Error al actualizar empleado:", error);
      throw error;
    }
  };

  return (
    <EmployeeContext.Provider
      value={{
        employees,
        currentEmployee, // Opcional
        createEmployee,
        getEmployees,
        deleteEmployee,
        getEmployee,
        updateEmployee,
      }}
    >
      {children}
    </EmployeeContext.Provider>
  );
}
