import express from "express";
import bcrypt from "bcrypt";
import { MongoClient } from "mongodb";

const servidor = express.Router();

// Expresiones regulares
const regexNombre = /^(?=.*[A-Z])[A-Za-z]+(?: [A-Za-z]+)*$/;
const regexContraseña = /^(?=.*[A-Za-z])(?=.*\d).{6,}$/;

// Crear usuario
servidor.post("/crear", async (peticion, respuesta) => {
    const { nombre, contraseña } = peticion.body;

    if (!regexNombre.test(nombre)) {
        return respuesta.status(400).json({
            mensaje: "Nombre inválido: mínimo 3 caracteres, al menos una mayúscula, sin espacios al inicio ni final"
        });
    }
    if (!regexContraseña.test(contraseña)) {
        return respuesta.status(400).json({
            mensaje: "Contraseña inválida: mínimo 6 caracteres, letras y números"
        });
    }

    const cliente = new MongoClient(process.env.DB_URI);
    try {
        await cliente.connect();
        const db = cliente.db("tienda");
        const coleccionUsuarios = db.collection("usuarios");

        const usuarioExistente = await coleccionUsuarios.findOne({ nombre });
        if (usuarioExistente) {
            return respuesta.status(400).json({ mensaje: "El usuario ya existe" });
        }

        const hashContraseña = await bcrypt.hash(contraseña, 10);
        await coleccionUsuarios.insertOne({ nombre, contraseña: hashContraseña, carrito: [] });
        respuesta.status(201).json({ mensaje: "Usuario creado correctamente", usuario: { nombre } });
    } catch (error) {
        respuesta.status(500).json({ mensaje: "Error en la base de datos", error: error.message });
    } finally {
        await cliente.close();
    }
});

// Listar usuarios
servidor.get("/", async (peticion, respuesta) => {
    const cliente = new MongoClient(process.env.DB_URI);
    try {
        await cliente.connect();
        const db = cliente.db("tienda");
        const coleccionUsuarios = db.collection("usuarios");
        const usuarios = await coleccionUsuarios.find().toArray();
        respuesta.json(usuarios.map(u => ({ nombre: u.nombre })));
    } catch (error) {
        respuesta.status(500).json({ mensaje: "Error en la base de datos", error: error.message });
    } finally {
        await cliente.close();
    }
});

export default servidor;
