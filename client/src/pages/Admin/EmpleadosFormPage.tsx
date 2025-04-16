import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useEmployees } from "../../context/EmpleadoContext";
import { useNavigate, useParams } from "react-router-dom";
import MenuAdmin from "../../menu/menuAdmin";
import axios from "axios"; // Asegúrate de tener esto para obtener los tipos de horario

function EmployeesFormPage() {
  const { register, handleSubmit, setValue } = useForm();
  const { createEmployee, getEmployee, updateEmployee } = useEmployees();
  const navigate = useNavigate();
  const params = useParams();

  const [tipoHorarios, setTipoHorarios] = useState<TipoHorario[]>([]);

  interface TipoHorario {
    _id: string;
    descripcion: string;
  }
  
  useEffect(() => {
    async function fetchTipoHorarios() {
      const res = await axios.get("http://localhost:4000/api/tipohorarios"); // Ajusta tu endpoint si es diferente
      setTipoHorarios(res.data);
    }

    async function loadEmployee() {
      if (params.id) {
        const employee = await getEmployee(params.id);
        if (employee) {
          setValue("name", employee.name);
          setValue("email", employee.email);
          setValue("role", employee.role);
          if (employee.tipoHorario?._id) {
            setValue("tipoHorario", employee.tipoHorario._id);
          }
        }
      }
    }

    fetchTipoHorarios();
    loadEmployee();
  }, [params.id, setValue]);

  const onSubmit = handleSubmit(async (data) => {
    try {
      if (params.id) {
        await updateEmployee(params.id, data);
      } else {
        await createEmployee(data);
      }
      navigate("/employees");
    } catch (error) {
      console.error("Error submitting form:", error);
    }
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
              className="w-full border border-gray-300 text-gray-800 px-4 py-2 rounded-lg my-2"
              autoFocus
            />

            <label htmlFor="email">Email</label>
            <input
              type="email"
              placeholder="Email"
              {...register("email")}
              className="w-full border border-gray-300 text-gray-800 px-4 py-2 rounded-lg my-2"
            />

            <label htmlFor="role">Role</label>
            <select
              {...register("role")}
              className="w-full border border-gray-300 text-gray-800 px-4 py-2 rounded-lg my-2"
            >
              <option value="employee">Employee</option>
              <option value="admin">Admin</option>
            </select>

            <label htmlFor="tipoHorario">Tipo de Horario</label>
            <select
              {...register("tipoHorario")}
              className="w-full border border-gray-300 text-gray-800 px-4 py-2 rounded-lg my-2"
            >
              <option value="">Selecciona un horario</option>
              {tipoHorarios.map((horario) => (
                <option key={horario._id} value={horario._id}>
                  {horario.descripcion}
                </option>
              ))}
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
