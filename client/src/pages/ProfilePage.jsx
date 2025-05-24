import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";

const ProfilePage = () => {
  const { user, updatePassword } = useAuth();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      return setError("Las contraseñas no coinciden");
    }

    try {
      await updatePassword(user.id, newPassword);
      setSuccess("Contraseña actualizada correctamente");
      setError("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError("Error al actualizar la contraseña");
      setSuccess("");
    }
  };

  return (
    <div className="max-w-3xl mx-auto my-10 p-8 bg-white rounded-lg shadow-md">
      <h1 className="text-3xl font-semibold text-blue-900 mb-6 border-b border-blue-200 pb-3">
        Perfil del Usuario
      </h1>

      <section className="mb-8">
        <p className="text-gray-700 mb-2">
          <span className="font-semibold">Nombre:</span> {user.name}
        </p>
        <p className="text-gray-700">
          <span className="font-semibold">Correo electrónico:</span> {user.email}
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold text-blue-900 mb-4">Cambiar contraseña</h2>

        {error && (
          <div className="bg-red-100 text-red-700 px-4 py-2 rounded mb-4 border border-red-300">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-100 text-green-700 px-4 py-2 rounded mb-4 border border-green-300">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5 max-w-md">
          <input
            type="password"
            placeholder="Nueva contraseña"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            className="px-4 py-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="password"
            placeholder="Confirmar nueva contraseña"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            className="px-4 py-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="bg-blue-700 text-white font-semibold py-3 rounded hover:bg-blue-800 transition"
          >
            Actualizar Contraseña
          </button>
        </form>
      </section>
    </div>
  );
};

export default ProfilePage;
