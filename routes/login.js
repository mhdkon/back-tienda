import express from "express";
import bcrypt from "bcrypt";
import { MongoClient } from "mongodb";

const servidor = express.Router();

// Login
servidor.post("/", async (peticion, respuesta) => {
    const { nombre, contraseña } = peticion.body;

    const cliente = new MongoClient(process.env.DB_URI);
    try {
        await cliente.connect();
        const db = cliente.db("tienda");
        const coleccionUsuarios = db.collection("usuarios");

        const usuario = await coleccionUsuarios.findOne({ nombre });
        if (!usuario) {
            return respuesta.status(400).json({ mensaje: "Usuario no encontrado" });
        }

        const contraseñaCorrecta = await bcrypt.compare(contraseña, usuario.contraseña);
        if (!contraseñaCorrecta) {
            return respuesta.status(400).json({ mensaje: "Contraseña incorrecta" });
        }

        respuesta.json({ mensaje: `Hola ${usuario.nombre}! Bienvenido a la tienda` });
    } catch (error) {
        respuesta.status(500).json({ mensaje: "Error en la base de datos", error: error.message });
    } finally {
        await cliente.close();
    }
});

export default servidor;
