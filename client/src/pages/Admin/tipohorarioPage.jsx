import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTipoHorario } from "../../context/tipohorarioContext"; 
import MenuAdmin from "../../menu/menuAdmin"; 
import { FaEdit, FaTrashAlt, FaPlus, FaTimes } from 'react-icons/fa';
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
    fechaCreacion: "", 
  });

  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    getTipoHorarios();  
    console.log(tipoHorarios);  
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

    if (!formData.fechaCreacion) {
      formData.fechaCreacion = new Date().toISOString();
    }

    if (!formData.nombre || !formData.hora_entrada || !formData.hora_salida) {
      return Swal.fire("Error", "Todos los campos son obligatorios", "error");
    }

    if (editMode) {
      await updateTipoHorario(editingId, formData);
    } else {
      await createTipoHorario(formData);
    }

    setFormData({ nombre: "", hora_entrada: "", hora_salida: "", fechaCreacion: "" });
    setEditMode(false);
    setEditingId(null);
    setShowForm(false);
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
        ? horario.fechaCreacion.split("T")[0] 
        : new Date().toISOString().split("T")[0], 
    });
    setEditMode(true);
    setEditingId(horario._id);
    setShowForm(true); 
  };

  const handleRegisterNew = () => {
    setFormData({ nombre: "", hora_entrada: "", hora_salida: "", fechaCreacion: "" });
    setEditMode(false);
    setEditingId(null);
    setShowForm(true); 
  };

  return (
    <div className="flex h-screen">
      <MenuAdmin />
      <div className="flex-1 p-6 space-y-6 bg-white rounded-lg">
        <h2 className="text-2xl font-semibold mb-6">Catálogo de Tipos de Horario</h2>

        {!editMode && (
          <div className="max-w-2xl mx-auto">
                  <button 
            onClick={() => {
              if (showForm) {
                setShowForm(false);
              } else {
                handleRegisterNew();
              }
            }}
            className={`flex items-center justify-center gap-2 w-full py-2 px-4 mb-6 text-sm font-semibold shadow-sm transition-all duration-300 ${
              showForm
                ? "bg-gradient-to-r from-red-500 to-red-700 hover:from-red-600 hover:to-red-800 focus:ring-2 focus:ring-red-300"
                : "bg-gradient-to-r from-green-500 to-green-700 hover:from-green-600 hover:to-green-800 focus:ring-2 focus:ring-green-300"
            } text-white`}
          >
            {showForm ? <FaTimes /> : <FaPlus />}
            {showForm ? "Cerrar Formulario" : "Registrar Nuevo Tipo de Horario"}
          </button>
          </div>
    
        )}

        {showForm && (
          <form onSubmit={handleSubmit} className="max-w-2xl mx-auto space-y-4 p-6 bg-white shadow-md rounded-lg">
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
        )}

        <div className="overflow-x-auto shadow-md rounded-lg">
        <table className="min-w-full bg-white table-auto">
          <thead>
            <tr className="bg-gray-100">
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
                <tr key={horario._id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="px-4 py-2 text-sm text-gray-800">{horario.nombre}</td>
                  <td className="px-4 py-2 text-sm text-gray-800">{horario.hora_entrada}</td>
                  <td className="px-4 py-2 text-sm text-gray-800">{horario.hora_salida}</td>
                  <td className="px-4 py-2 text-sm text-gray-800">
                    {isNaN(new Date(horario.fechaCreacion)) ? 'Fecha no válida' : new Date(horario.fechaCreacion).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-2 text-sm flex gap-2">
                    <button
                      className="text-blue-600 hover:text-blue-800"
                      onClick={() => handleEdit(horario)}
                    >
                      <FaEdit /> 
                    </button>
                    <button
                      className="text-red-600 hover:text-red-800"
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
    </div>
  );
};

export default TipoHorarioPage;
