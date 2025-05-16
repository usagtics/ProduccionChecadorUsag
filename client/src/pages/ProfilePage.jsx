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
      setError(""); // Limpiar cualquier mensaje de error previo
    } catch (err) {
      setError("Error al actualizar la contraseña");
      setSuccess(""); // Limpiar cualquier mensaje de éxito previo
    }
  };

  return (
    <div>
      <h1>Perfil del Usuario</h1>
      <div>
        <p><strong>Nombre:</strong> {user.name}</p>
        <p><strong>Correo electrónico:</strong> {user.email}</p>
        {/* Otros datos del perfil */}

        <h2>Cambiar contraseña</h2>
        {error && <p className="text-red-500">{error}</p>}
        {success && <p className="text-green-500">{success}</p>}

        <form onSubmit={handleSubmit}>
          <input
            type="password"
            placeholder="Nueva contraseña"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Confirmar nueva contraseña"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          <button type="submit">Actualizar Contraseña</button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
