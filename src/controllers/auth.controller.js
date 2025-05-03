import User from '../models/user.model.js';
import bcrypt from 'bcryptjs';
import { createAccessToken } from '../libs/jwt.js';
import jwt from 'jsonwebtoken';
import { TOKEN_SECRET } from '../config.js';
import Employee from '../models/empleados.model.js';  // Asegúrate de que esto esté aquí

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

    // 👇 Asociar si el rol es employee
    if (role === "client") {
      // Verificar si ya existe un empleado con este email
      let empleado = await Employee.findOne({ email });

      // Si no existe, lo crea
      if (!empleado) {
        empleado = await Employee.create({
          name: username,
          email: email,
          role: "client",
        });
      }

      // Asociar empleadoId al usuario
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

    // 🔍 Buscar el empleado usando el empleadoId del User
    const empleado = await Employee.findById(userFound.empleadoId);
    if (!empleado) return res.status(404).json({ message: "Empleado no vinculado a este usuario" });

    // 🔐 Crear el token incluyendo el empleadoId
    const token = await createAccessToken({
      id: userFound._id,
      role: userFound.role,
      empleadoId: empleado._id, // ✅ Esto es clave
    });

    res.cookie("token", token);
    res.json({
      id: userFound._id,
      username: userFound.username,
      email: userFound.email,
      role: userFound.role,
      empleadoId: empleado._id, // ✅ Devolver también al frontend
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
  const userFound = await User.findById(req.user.id); // Usamos req.user.id (empleadoId)

  if (!userFound) return res.status(400).json({ message: "User not found" });

  return res.json({
    id: userFound._id,
    username: userFound.username,
    email: userFound.email,
    role: userFound.role, // ✅ Agregado en respuesta
    empleadoId: userFound.empleadoId, // ✅ AGREGA ESTO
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

    return res.json({
      id: userFound._id,
      username: userFound.username,
      email: userFound.email,
      role: userFound.role, 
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


