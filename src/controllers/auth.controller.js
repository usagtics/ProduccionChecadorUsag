import User from '../models/user.model.js';
import bcrypt from 'bcryptjs';
import { createAccessToken } from '../libs/jwt.js';
import jwt from 'jsonwebtoken';
import { TOKEN_SECRET } from '../config.js';
import Employee from '../models/empleados.model.js';  

export const register = async (req, res) => {
  const { email, password, username, role } = req.body;

  try {
    const userFound = await User.findOne({ email });
    if (userFound) return res.status(400).json(["The email already in use"]);

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = new User({
      email,
      username,
      password: passwordHash,
      role,
    });

    const userSaved = await newUser.save();

    if (role === "client") {
      let empleado = await Employee.findOne({ email });

      if (!empleado) {
        empleado = await Employee.create({
          name: username,
          email: email,
          role: "client",
        });
      }

      userSaved.empleadoId = empleado._id;
      await userSaved.save();
    }

    const token = await createAccessToken({ id: userSaved._id, role: userSaved.role });

    res.cookie("token", token);
    res.json({
      id: userSaved._id,
      username: userSaved.username,
      email: userSaved.email,
      role: userSaved.role,
      empleadoId: userSaved.empleadoId || null,
      createdAt: userSaved.createdAt,
      updatedAt: userSaved.updatedAt,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const userFound = await User.findOne({ email });

    if (!userFound) return res.status(400).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, userFound.password);
    if (!isMatch) return res.status(400).json({ message: "Incorrect password" });

    const empleado = await Employee.findById(userFound.empleadoId);
    if (!empleado) return res.status(404).json({ message: "Empleado no vinculado a este usuario" });

    const token = await createAccessToken({
      id: userFound._id,
      role: empleado.role, // ✅ Usamos el rol del empleado
      empleadoId: empleado._id,
    });

    res.cookie("token", token);
    res.json({
      id: userFound._id,
      username: userFound.username,
      email: userFound.email,
      role: empleado.role, // ✅ Mostramos el rol del empleado
      empleadoId: empleado._id,
      createdAt: userFound.createdAt,
      updatedAt: userFound.updatedAt,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const logout = (req, res) => {
  res.cookie('token', "", {
    expires: new Date(0)
  });
  return res.sendStatus(200);
};

export const profile = async (req, res) => {
  const userFound = await User.findById(req.user.id);
  if (!userFound) return res.status(400).json({ message: "User not found" });

  const empleado = await Employee.findById(userFound.empleadoId);
  if (!empleado) return res.status(404).json({ message: "Empleado no vinculado" });

  return res.json({
    id: userFound._id,
    username: userFound.username,
    email: userFound.email,
    role: empleado.role, // ✅ Usamos rol del empleado también aquí
    empleadoId: userFound.empleadoId,
    createdAt: userFound.createdAt,
    updatedAt: userFound.updatedAt,
  });
};

export const verifyToken = async (req, res) => {
  const { token } = req.cookies;

  if (!token) return res.status(401).json({ message: "Unauthorized" });

  jwt.verify(token, TOKEN_SECRET, async (err, user) => {
    if (err) return res.status(401).json({ message: "Unauthorized" });

    const userFound = await User.findById(user.id);
    if (!userFound) return res.status(401).json({ message: "Unauthorized" });

    const empleado = await Employee.findById(userFound.empleadoId);
    if (!empleado) return res.status(404).json({ message: "Empleado no vinculado" });

    if (empleado.role !== 'admin') {
      return res.status(403).json({ message: "Forbidden" });
    }

    return res.json({
      id: userFound._id,
      username: userFound.username,
      email: userFound.email,
      role: empleado.role,
      empleadoId: userFound.empleadoId,
    });
  });
};

export const asociarUsuariosConEmpleados = async (req, res) => {
  try {
    const usuarios = await User.find({ empleadoId: { $exists: false } });

    const resultados = [];

    for (const usuario of usuarios) {
      const empleado = await Employee.findOne({ email: usuario.email });

      if (empleado) {
        usuario.empleadoId = empleado._id;

        if (usuario.role !== "employee") {
          usuario.role = "employee";
        }

        await usuario.save();
        resultados.push({ email: usuario.email, estado: "vinculado" });
      } else {
        resultados.push({ email: usuario.email, estado: "sin empleado" });
      }
    }

    res.json({ mensaje: "Asociaciones completadas", resultados });
  } catch (error) {
    res.status(500).json({ mensaje: "Error al asociar usuarios con empleados", error: error.message });
  }
};
