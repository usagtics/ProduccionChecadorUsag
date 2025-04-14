import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useEmployees } from "../../context/EmpleadoContext";  // Asegúrate de que la ruta es correcta
import { useNavigate, useParams } from "react-router-dom";
import MenuAdmin from "../../menu/menuAdmin";

function EmployeesFormPage() {
  const { register, handleSubmit, setValue } = useForm();
  const { createEmployee, getEmployee, updateEmployee } = useEmployees();
  const navigate = useNavigate();
  const params = useParams();

  useEffect(() => {
    async function loadEmployee() {
      if (params.id) {
        const employee = await getEmployee(params.id);
        if (employee) {
          setValue("name", employee.name);
          setValue("email", employee.email);
          setValue("role", employee.role);
        }
      }
    }
    loadEmployee();
  }, [params.id]);  // Agregar params.id aquí
  
 
  const onSubmit = handleSubmit(async (data) => {
    try {
      if (params.id) {
        await updateEmployee(params.id, data);  // Asegúrate de que updateEmployee sea una función asíncrona
      } else {
        await createEmployee(data);
      }
      navigate("/employees");
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  

    navigate("/employees");
  });

  return (
    <div className="flex min-h-screen">
      <MenuAdmin />
      <div className="flex-1 bg-gray-100 p-10">
      <div className="bg-white shadow-lg max-w-md w-full p-8 rounded-2xl mx-auto transition-all duration-300">
      <form onSubmit={onSubmit}>
        <label htmlFor="name">Name</label>
        <input
          type="text"
          placeholder="Name"
          {...register("name")}
          className="w-full border border-gray-300 text-gray-800 px-4 py-2 rounded-lg my-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          autoFocus
        />

        <label htmlFor="email">Email</label>
        <input
          type="email"
          placeholder="Email"
          {...register("email")}
          className="w-full border border-gray-300 text-gray-800 px-4 py-2 rounded-lg my-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />

        <label htmlFor="role">Role</label>
        <select
          {...register("role")}
          className="w-full border border-gray-300 text-gray-800 px-4 py-2 rounded-lg my-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
          <option value="employee">Employee</option>
          <option value="admin">Admin</option>
        </select>
        <div className="flex justify-end gap-2">
              <button
                type="submit"
                className="bg-blue-400 px-4 py-2 rounded-md text-white mt-4"
              >
                Guardar
              </button>
              <button
                type="button"
                onClick={() => navigate("/employees")}
                className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-md mt-4"
              >
                Cerrar
              </button>
            </div>
      </form>
    </div>
      </div>
   
    </div>
 
  );
}

export default EmployeesFormPage;
