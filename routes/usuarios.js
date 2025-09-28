import express from "express";
import bcrypt from "bcrypt";
import { MongoClient } from "mongodb";
import jwt from "jsonwebtoken";

const servidor = express.Router();
const SECRET = process.env.JWT_SECRET || "miclavesupersecreta";

// Expresiones regulares
const regexNombre = /^(?=.*[A-Z])[A-Za-z]+(?: [A-Za-z]+)*$/;
const regexContraseña = /^(?=.*[A-Za-z])(?=.*\d).{6,}$/;

// Crear usuario
servidor.post("/crear", async (req, res) => {
  const { nombre, contraseña } = req.body;

  if (!regexNombre.test(nombre)) {
    return res.status(400).json({ mensaje: "Nombre inválido" });
  }
  if (!regexContraseña.test(contraseña)) {
    return res.status(400).json({ mensaje: "Contraseña inválida" });
  }

  const cliente = new MongoClient(process.env.DB_URI);
  try {
    await cliente.connect();
    const db = cliente.db("tienda");
    const coleccionUsuarios = db.collection("usuarios");

    const usuarioExistente = await coleccionUsuarios.findOne({ nombre });
    if (usuarioExistente) {
      return res.status(400).json({ mensaje: "El usuario ya existe" });
    }

    const hashContraseña = await bcrypt.hash(contraseña, 10);
    await coleccionUsuarios.insertOne({ nombre, contraseña: hashContraseña, carrito: [] });
    res.status(201).json({ mensaje: "Usuario creado correctamente", usuario: { nombre } });
  } catch (error) {
    res.status(500).json({ mensaje: "Error en la base de datos", error: error.message });
  } finally {
    await cliente.close();
  }
});

// Login
servidor.post("/login", async (req, res) => {
  const { nombre, contraseña } = req.body;

  const cliente = new MongoClient(process.env.DB_URI);
  try {
    await cliente.connect();
    const db = cliente.db("tienda");
    const coleccionUsuarios = db.collection("usuarios");

    const usuario = await coleccionUsuarios.findOne({ nombre });
    if (!usuario) return res.status(400).json({ mensaje: "Usuario o contraseña incorrecta" });

    const passCorrecta = await bcrypt.compare(contraseña, usuario.contraseña);
    if (!passCorrecta) return res.status(400).json({ mensaje: "Usuario o contraseña incorrecta" });

    // Crear token JWT
    const token = jwt.sign({ nombre: usuario.nombre }, SECRET, { expiresIn: "1h" });

    res.json({ mensaje: "Login correcto", token });
  } catch (error) {
    res.status(500).json({ mensaje: "Error en la base de datos", error: error.message });
  } finally {
    await cliente.close();
  }
});

export default servidor;
