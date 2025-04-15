import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTipoHorario } from "../../context/tipoHorarioContext"; // Asegúrate de que esta ruta sea correcta
import MenuAdmin from "../../menu/menuAdmin"; // Asegúrate de que esta ruta también sea correcta

const TipoHorarioPage = () => {
  const navigate = useNavigate();

  const {
    tipoHorarios,
    getTipoHorarios,
    createTipoHorario,
    updateTipoHorario, // Asegúrate de que esta función esté en el contexto
    deleteTipoHorario,
  } = useTipoHorario();

  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    fechaCreacion: "",
  });

  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    getTipoHorarios();
  }, [getTipoHorarios]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.nombre || !formData.fechaCreacion) return;

    if (editMode) {
      await updateTipoHorario(editingId, formData); // Asegúrate de que la función updateTipoHorario esté bien definida
    } else {
      await createTipoHorario(formData);
    }

    setFormData({ nombre: "", descripcion: "", fechaCreacion: "" });
    setEditMode(false);
    setEditingId(null);
    await getTipoHorarios();
  };

  const handleDelete = async (id) => {
    await deleteTipoHorario(id);
    await getTipoHorarios();
  };

  const handleEdit = (horario) => {
    setFormData({
      nombre: horario.nombre,
      descripcion: horario.descripcion,
      fechaCreacion: horario.fechaCreacion,
    });
    setEditMode(true);
    setEditingId(horario._id);
  };

  return (
    <div className="flex h-screen">
      <MenuAdmin />
      <div className="max-w-4xl mx-auto mt-4 p-4 bg-white shadow-lg rounded-lg">
        <h2 className="text-2xl font-semibold mb-6">Catálogo de Tipos de Horario</h2>

        <form onSubmit={handleSubmit} className="space-y-4 mb-6">
          <div>
            <label htmlFor="nombre" className="block text-sm font-medium text-gray-700">Nombre</label>
            <input
              type="text"
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              id="nombre"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="descripcion" className="block text-sm font-medium text-gray-700">Descripción</label>
            <input
              type="text"
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              id="descripcion"
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="fechaCreacion" className="block text-sm font-medium text-gray-700">Fecha de creación</label>
            <input
              type="date"
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              id="fechaCreacion"
              name="fechaCreacion"
              value={formData.fechaCreacion}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="w-full py-2 px-4 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700">
            {editMode ? 'Actualizar' : 'Guardar'}
          </button>
        </form>

        <table className="min-w-full bg-white border border-gray-300 rounded-md shadow-md">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Nombre</th>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Descripción</th>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Fecha de Creación</th>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {tipoHorarios && tipoHorarios.length > 0 ? (
              tipoHorarios.map((horario) => (
                <tr key={horario._id} className="border-t border-gray-200">
                  <td className="px-4 py-2 text-sm text-gray-800">{horario.nombre}</td>
                  <td className="px-4 py-2 text-sm text-gray-800">{horario.descripcion || "-"}</td>
                  <td className="px-4 py-2 text-sm text-gray-800">{new Date(horario.fechaCreacion).toLocaleDateString()}</td>
                  <td className="px-4 py-2 text-sm">
                    <button
                      className="bg-green-600 text-white py-1 px-3 rounded-md hover:bg-green-700 mr-2"
                      onClick={() => handleEdit(horario)}
                    >
                      Editar
                    </button>
                    <button
                      className="bg-red-600 text-white py-1 px-3 rounded-md hover:bg-red-700"
                      onClick={() => handleDelete(horario._id)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="px-4 py-2 text-center text-sm text-gray-800">No hay tipos de horario registrados.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TipoHorarioPage;
