import express from "express";
import { MongoClient, ObjectId } from "mongodb";

const servidor = express.Router();

// Ver carrito y saludo
servidor.get("/:nombre", async (peticion, respuesta) => {
    const { nombre } = peticion.params;
    const cliente = new MongoClient(process.env.DB_URI);

    try {
        await cliente.connect();
        const db = cliente.db("tienda");
        const coleccionUsuarios = db.collection("usuarios");

        const usuario = await coleccionUsuarios.findOne({ nombre });
        if (!usuario) return respuesta.status(404).json({ mensaje: "Usuario no encontrado" });

        respuesta.json({ mensaje: `Hola ${usuario.nombre}`, carrito: usuario.carrito || [] });
    } catch (error) {
        respuesta.status(500).json({ mensaje: "Error en la base de datos", error: error.message });
    } finally {
        await cliente.close();
    }
});

// Añadir producto al carrito
servidor.post("/:nombre/agregar", async (peticion, respuesta) => {
    const { nombre } = peticion.params;
    const { productoId } = peticion.body;
    const cliente = new MongoClient(process.env.DB_URI);

    try {
        await cliente.connect();
        const db = cliente.db("tienda");
        const coleccionUsuarios = db.collection("usuarios");
        const coleccionProductos = db.collection("productos");

        const usuario = await coleccionUsuarios.findOne({ nombre });
        const producto = await coleccionProductos.findOne({ _id: new ObjectId(productoId) });

        if (!usuario || !producto) {
            return respuesta.status(404).json({ mensaje: "Usuario o producto no encontrado" });
        }

        await coleccionUsuarios.updateOne(
            { nombre },
            { $push: { carrito: producto } }
        );

        respuesta.json({ mensaje: `${producto.nombre} agregado al carrito` });
    } catch (error) {
        respuesta.status(500).json({ mensaje: "Error en la base de datos", error: error.message });
    } finally {
        await cliente.close();
    }
});

// Quitar producto del carrito
servidor.post("/:nombre/quitar", async (peticion, respuesta) => {
    const { nombre } = peticion.params;
    const { productoId } = peticion.body;
    const cliente = new MongoClient(process.env.DB_URI);

    try {
        await cliente.connect();
        const db = cliente.db("tienda");
        const coleccionUsuarios = db.collection("usuarios");

        const usuario = await coleccionUsuarios.findOne({ nombre });
        if (!usuario) return respuesta.status(404).json({ mensaje: "Usuario no encontrado" });

        await coleccionUsuarios.updateOne(
            { nombre },
            { $pull: { carrito: { _id: new ObjectId(productoId) } } }
        );

        respuesta.json({ mensaje: "Producto eliminado del carrito" });
    } catch (error) {
        respuesta.status(500).json({ mensaje: "Error en la base de datos", error: error.message });
    } finally {
        await cliente.close();
    }
});

export default servidor;
