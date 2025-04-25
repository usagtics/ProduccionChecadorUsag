import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useEmployees } from "../../context/EmpleadoContext";
import { useNavigate, useParams } from "react-router-dom";
import MenuAdmin from "../../menu/menuAdmin";
import axios from "axios";

// Este archivo debe tener extensión .tsx
interface TipoHorario {
  _id: string;
  nombre: string;
  hora_entrada: string;
  hora_salida: string;
}

function EmployeesFormPage() {
  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      name: "",
      email: "",
      role: "employee",
      tipoHorario: "",
    },
  });

  const { createEmployee, getEmployee, updateEmployee } = useEmployees();
  const navigate = useNavigate();
  const params = useParams();

  // Asegúrate de que el estado tiposHorario tenga el tipo correcto
  const [tiposHorario, setTiposHorario] = useState<TipoHorario[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTiposHorario = async () => {
      try {
        const res = await axios.get("http://localhost:4000/api/tipohorarios");
        setTiposHorario(res.data);
      } catch (error) {
        console.error("Error al cargar los tipos de horario:", error);
      }
    };

    // Cargar los tipos de horario
    fetchTiposHorario();

    // Cargar los datos del empleado si hay un ID en los parámetros
    if (params.id) {
      const fetchEmployee = async () => {
        try {
          const employeeData = await getEmployee(params.id);
          // Llenar los valores del formulario con los datos del empleado
          reset({
            name: employeeData.name,
            email: employeeData.email,
            role: employeeData.role,
            tipoHorario: employeeData.tipoHorario?._id || "",
          });
        } catch (error) {
          console.error("Error al cargar el empleado:", error);
        }
      };

      fetchEmployee();
    } else {
      reset({ name: "", email: "", role: "employee", tipoHorario: "" });
    }

    setLoading(false);
  }, [params.id, getEmployee, reset]);

  const onSubmit = handleSubmit(async (data) => {
    if (!data.tipoHorario) {
      alert("Selecciona un tipo de horario.");
      return;
    }

    try {
      if (params.id) {
        await updateEmployee(params.id, { ...data, tipoHorario: data.tipoHorario });
      } else {
        await createEmployee({ ...data, tipoHorario: data.tipoHorario });
      }
      navigate("/employees");
    } catch (error) {
      console.error("Error al guardar:", error);
      alert("Hubo un error al guardar el empleado.");
    }
  });

  if (loading) return <div>Cargando...</div>;

  return (
    <div className="flex min-h-screen">
      <MenuAdmin />
      <div className="flex-1 bg-gray-100 p-10">
        <div className="bg-white shadow-lg max-w-md w-full p-8 rounded-2xl mx-auto">
          <form onSubmit={onSubmit}>
            <label htmlFor="name" className="text-gray-800 font-semibold">Nombre</label>
            <input
              type="text"
              {...register("name")}
              placeholder="Nombre"
              className="w-full border border-gray-300 px-4 py-2 rounded-lg my-2 text-gray-800"
            />

            <label htmlFor="email" className="text-gray-800 font-semibold">Correo electrónico</label>
            <input
              type="email"
              {...register("email")}
              placeholder="Correo"
              className="w-full border border-gray-300 px-4 py-2 rounded-lg my-2 text-gray-800"
            />

            <label htmlFor="role" className="text-gray-800 font-semibold">Rol</label>
            <select
              {...register("role")}
              className="w-full border border-gray-300 px-4 py-2 rounded-lg my-2 text-gray-800"
            >
              <option value="employee">Empleado</option>
              <option value="admin">Administrador</option>
            </select>

            <label htmlFor="tipoHorario" className="text-gray-800 font-semibold">Tipo de horario</label>
            <select
              {...register("tipoHorario")}
              className="px-2 py-1 border border-gray-300 rounded-md bg-white text-gray-800"
            >
              <option value="">Seleccionar horario</option>
              {tiposHorario.map((tipo) => (
                <option key={tipo._id} value={tipo._id}>
                  {tipo.nombre} {/* Nombre del tipo de horario */}
                </option>
              ))}
            </select>

            <div className="flex justify-end gap-2">
              <button
                type="submit"
                className="bg-blue-500 text-white px-4 py-2 rounded-md mt-4"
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
