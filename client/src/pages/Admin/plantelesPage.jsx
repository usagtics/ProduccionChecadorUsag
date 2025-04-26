import React, { useEffect, useState } from "react";
import { usePlanteles } from "../../context/plantelesContext";
import Swal from "sweetalert2";
import { FaEdit, FaTrashAlt } from "react-icons/fa";
import MenuAdmin from "../../menu/menuAdmin";

const PlantelesPage = () => {
  const { planteles, getPlanteles, createPlantel, updatePlantel, deletePlantel } = usePlanteles();

  const [formData, setFormData] = useState({
    nombre: "",
    direccion: "",
    fechaCreacion: "",
    activo: false,
  });

  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [hideRegisterButton, setHideRegisterButton] = useState(false);

  useEffect(() => {
    getPlanteles();
  }, [getPlanteles]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.fechaCreacion) {
      formData.fechaCreacion = new Date().toISOString();
    }

    if (!formData.nombre || !formData.direccion) {
      return Swal.fire("Error", "Todos los campos son obligatorios", "error");
    }

    if (editMode) {
      await updatePlantel(editingId, formData);
    } else {
      await createPlantel(formData);
    }

    setFormData({ nombre: "", direccion: "", fechaCreacion: "", activo: false });
    setEditMode(false);
    setEditingId(null);
    setShowForm(false);
    setHideRegisterButton(false);
    await getPlanteles();
  };

  const handleDelete = async (id) => {
    const confirm = await Swal.fire({
      title: "¿Estás seguro?",
      text: "Esta acción eliminará el plantel permanentemente.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (confirm.isConfirmed) {
      await deletePlantel(id);
      await getPlanteles();
      Swal.fire("Eliminado", "El plantel ha sido eliminado exitosamente", "success");
    }
  };

  const handleEdit = (plantel) => {
    setFormData({
      nombre: plantel.nombre || "",
      direccion: plantel.direccion || "",
      fechaCreacion: plantel.fechaCreacion
        ? plantel.fechaCreacion.split("T")[0]
        : new Date().toISOString().split("T")[0],
      activo: plantel.activo || false,
    });
    setEditMode(true);
    setEditingId(plantel._id);
    setShowForm(true);
    setHideRegisterButton(true);
  };

  const handleRegisterNew = () => {
    setFormData({ nombre: "", direccion: "", fechaCreacion: "", activo: false });
    setEditMode(false);
    setEditingId(null);
    setShowForm(true);
    setHideRegisterButton(true); 
  };

  return (
    <div className="flex">
      <div>
        <MenuAdmin />
      </div>

      <div className="flex-1 p-6 space-y-6">
        <h2 className="text-2xl font-semibold text-center text-gray-800">Catálogo de Planteles</h2>

        {/* Botón para registrar nuevo */}
        {!hideRegisterButton && (
          <div className="max-w-2xl mx-auto">
            <button
              onClick={() => {
                if (showForm) {
                  setShowForm(false);
                } else {
                  handleRegisterNew();
                }
              }}
              className={`w-full py-3 mb-4 text-white rounded-md ${
                showForm
                  ? "bg-red-600 hover:bg-red-700 focus:ring-red-500"
                  : "bg-green-600 hover:bg-green-700 focus:ring-green-500"
              }`}
            >
              {showForm ? "Cerrar Formulario" : "Registrar Nuevo Plantel"}
            </button>
          </div>
        )}

        {/* Formulario */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="max-w-2xl mx-auto space-y-4 p-6 bg-white shadow-md rounded-lg"
          >
            <div>
              <input
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                placeholder="Nombre del plantel"
                className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <input
                type="text"
                name="direccion"
                value={formData.direccion}
                onChange={handleChange}
                placeholder="Ubicación"
                className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <input
                type="date"
                name="fechaCreacion"
                value={formData.fechaCreacion}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="inline-flex items-center">
                <input
                  type="checkbox"
                  name="activo"
                  checked={formData.activo}
                  onChange={handleChange}
                  className="form-checkbox h-5 w-5 text-blue-600"
                />
                <span className="ml-2 text-sm text-gray-700">Activo</span>
              </label>
            </div>
            <button
              type="submit"
              className="w-full py-3 mt-4 text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {editMode ? "Actualizar Plantel" : "Guardar Plantel"}
            </button>
          </form>
        )}

        <div className="overflow-x-auto shadow-md rounded-lg">
          <table className="min-w-full bg-white table-auto">
            <thead>
              <tr className="bg-gray-100">
                <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Nombre</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Dirección</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Fecha de Creación</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Activo</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {planteles.map((plantel) => (
                <tr key={plantel._id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-800">{plantel.nombre}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{plantel.direccion}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(plantel.fechaCreacion).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {plantel.activo ? "Activo" : "Inactivo"}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 space-x-2">
                    <button
                      onClick={() => handleEdit(plantel)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => handleDelete(plantel._id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <FaTrashAlt />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
};

export default PlantelesPage;
