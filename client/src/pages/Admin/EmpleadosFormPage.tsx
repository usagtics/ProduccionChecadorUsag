import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useEmployees } from "../../context/EmpleadoContext";
import { useNavigate, useParams } from "react-router-dom";
import MenuAdmin from "../../menu/menuAdmin";
import axios from "axios";

interface TipoHorario {
  _id: string;
  descripcion: string;
}

interface EmployeeFormData {
  name: string;
  email: string;
  role: string;
  tipoHorario: string;
}

function EmployeesFormPage() {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<EmployeeFormData>();

  const { createEmployee, getEmployee, updateEmployee } = useEmployees();
  const navigate = useNavigate();
  const params = useParams();

  const [tipoHorarios, setTipoHorarios] = useState<TipoHorario[]>([]);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function fetchTipoHorarios() {
      try {
        const res = await axios.get("http://localhost:4000/api/tipohorarios");
        setTipoHorarios(res.data);
      } catch (err) {
        console.error("Error al obtener los tipos de horario:", err);
        setErrorMessage("Error al cargar tipos de horario.");
      }
    }

    fetchTipoHorarios();
  }, []);

  useEffect(() => {
    async function loadEmployee() {
      if (params.id) {
        try {
          const employee = await getEmployee(params.id);
          if (employee) {
            setValue("name", employee.name);
            setValue("email", employee.email);
            setValue("role", employee.role);
            if (employee.tipoHorario?._id) {
              setValue("tipoHorario", employee.tipoHorario._id);
            }
          }
        } catch (err) {
          console.error("Error al cargar el empleado:", err);
          setErrorMessage("Error al cargar datos del empleado.");
        }
      }
    }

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
      setErrorMessage("Ocurrió un error al guardar el empleado.");
    }
  });

  return (
    <div className="flex min-h-screen">
      <MenuAdmin />
      <div className="flex-1 bg-gray-100 p-10">
        <div className="bg-white shadow-lg max-w-md w-full p-8 rounded-2xl mx-auto transition-all duration-300">
          <form onSubmit={onSubmit}>
            {errorMessage && (
              <p className="text-red-500 text-sm mb-4">{errorMessage}</p>
            )}

            <label htmlFor="name">Nombre</label>
            <input
              type="text"
              placeholder="Nombre"
              {...register("name", { required: "El nombre es requerido" })}
              className="w-full border border-gray-300 text-gray-800 px-4 py-2 rounded-lg my-2"
              autoFocus
            />
            {errors.name && (
              <p className="text-red-500 text-sm">{errors.name.message}</p>
            )}

            <label htmlFor="email">Email</label>
            <input
              type="email"
              placeholder="Correo electrónico"
              {...register("email", {
                required: "El correo es requerido",
                pattern: {
                  value: /^[^@]+@[^@]+\.[a-zA-Z]{2,}$/,
                  message: "Correo inválido",
                },
              })}
              className="w-full border border-gray-300 text-gray-800 px-4 py-2 rounded-lg my-2"
            />
            {errors.email && (
              <p className="text-red-500 text-sm">{errors.email.message}</p>
            )}

            <label htmlFor="role">Rol</label>
            <select
              {...register("role", { required: "El rol es requerido" })}
              className="w-full border border-gray-300 text-gray-800 px-4 py-2 rounded-lg my-2"
            >
              <option value="">Selecciona un rol</option>
              <option value="employee">Empleado</option>
              <option value="admin">Administrador</option>
            </select>
            {errors.role && (
              <p className="text-red-500 text-sm">{errors.role.message}</p>
            )}

            <label htmlFor="tipoHorario">Tipo de Horario</label>
            <select
              {...register("tipoHorario", {
                required: "Selecciona un tipo de horario",
              })}
              className="w-full border border-gray-300 text-gray-800 px-4 py-2 rounded-lg my-2"
            >
              <option value="">Selecciona un horario</option>
              {tipoHorarios.map((horario) => (
                <option key={horario._id} value={horario._id}>
                  {horario.descripcion}
                </option>
              ))}
            </select>
            {errors.tipoHorario && (
              <p className="text-red-500 text-sm">{errors.tipoHorario.message}</p>
            )}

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
