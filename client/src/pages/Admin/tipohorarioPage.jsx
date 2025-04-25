import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTipoHorario } from "../../context/tipoHorarioContext"; 
import MenuAdmin from "../../menu/menuAdmin"; 
import { FaEdit, FaTrashAlt } from 'react-icons/fa';
import Swal from "sweetalert2";

const TipoHorarioPage = () => {
  const navigate = useNavigate();

  const {
    tipoHorarios,
    getTipoHorarios,
    createTipoHorario,
    updateTipoHorario, 
    deleteTipoHorario,
  } = useTipoHorario();

  const [formData, setFormData] = useState({
    nombre: "",
    hora_entrada: "",
    hora_salida: "",
    fechaCreacion: "", // Este valor será asignado automáticamente
  });

  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    getTipoHorarios();  // Asegúrate de que esta función esté correctamente definida
    console.log(tipoHorarios);  // Revisa si tipoHorarios está recibiendo los datos correctamente
  }, [getTipoHorarios]);
  

  const isValidTime = (time) => {
    const regex = /^([01]?[0-9]|2[0-3]):([0-5]?[0-9])$/;
    return regex.test(time);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    // Si la fecha de creación no se ha proporcionado, la generamos automáticamente
    if (!formData.fechaCreacion) {
      formData.fechaCreacion = new Date().toISOString();
    }
  
    // Validar los demás campos como de costumbre
    if (!formData.nombre || !formData.hora_entrada || !formData.hora_salida) {
      return Swal.fire("Error", "Todos los campos son obligatorios", "error");
    }
  
    // Enviar datos al backend
    if (editMode) {
      await updateTipoHorario(editingId, formData);
    } else {
      await createTipoHorario(formData);
    }
  
    setFormData({ nombre: "", hora_entrada: "", hora_salida: "", fechaCreacion: "" });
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
      nombre: horario.nombre || "",
      hora_entrada: horario.hora_entrada || "",
      hora_salida: horario.hora_salida || "",
      fechaCreacion: horario.fechaCreacion
        ? horario.fechaCreacion.split("T")[0] // formateo a yyyy-mm-dd si viene como ISO
        : new Date().toISOString().split("T")[0], // Si no tiene fecha, asignamos la actual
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
            <label htmlFor="hora_entrada" className="block text-sm font-medium text-gray-700">Hora de Entrada (HH:mm)</label>
            <input
              type="text"
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              id="hora_entrada"
              name="hora_entrada"
              value={formData.hora_entrada}
              onChange={handleChange}
              placeholder="Ej. 08:00"
              required
            />
          </div>

          <div>
            <label htmlFor="hora_salida" className="block text-sm font-medium text-gray-700">Hora de Salida (HH:mm)</label>
            <input
              type="text"
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              id="hora_salida"
              name="hora_salida"
              value={formData.hora_salida}
              onChange={handleChange}
              placeholder="Ej. 18:00"
              required
            />
          </div>

          <div>
            <label htmlFor="fechaCreacion" className="block text-sm font-medium text-gray-700">Fecha de Creación</label>
            <input
              type="date"
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              id="fechaCreacion"
              name="fechaCreacion"
              value={formData.fechaCreacion}
              readOnly 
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
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Hora de Entrada</th>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Hora de Salida</th>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Fecha de Creación</th>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {tipoHorarios && tipoHorarios.length > 0 ? (
              tipoHorarios.map((horario) => (
                <tr key={horario._id} className="border-t border-gray-200">
                  <td className="px-4 py-2 text-sm text-gray-800">{horario.nombre}</td>
                  <td className="px-4 py-2 text-sm text-gray-800">{horario.hora_entrada}</td>
                  <td className="px-4 py-2 text-sm text-gray-800">{horario.hora_salida}</td>
                  <td className="px-4 py-2 text-sm text-gray-800">
  {isNaN(new Date(horario.fechaCreacion)) ? 'Fecha no válida' : new Date(horario.fechaCreacion).toLocaleDateString()}
</td>

                  <td className="px-4 py-2 text-sm">
                    <button
                      className="bg-green-600 text-white py-1 px-3 rounded-md hover:bg-green-700 mr-2"
                      onClick={() => handleEdit(horario)}
                    >
                      <FaEdit /> 
                    </button>
                    <button
                      className="bg-red-600 text-white py-1 px-3 rounded-md hover:bg-red-700"
                      onClick={() => handleDelete(horario._id)}
                    >
                      <FaTrashAlt /> 
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="px-4 py-2 text-center text-sm text-gray-800">No hay tipos de horario registrados.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TipoHorarioPage;
