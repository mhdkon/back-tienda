import express from "express";
import { MongoClient, ObjectId } from "mongodb";

const servidor = express.Router();

// Validación simple
const validarProducto = (producto) => {
    if (!producto.nombre || typeof producto.nombre !== "string" || producto.nombre.length < 2) {
        return "Nombre inválido: mínimo 2 caracteres";
    }
    if (!producto.precio || typeof producto.precio !== "number" || producto.precio <= 0) {
        return "Precio inválido: debe ser un número mayor que 0";
    }
    return null;
};

// Listar productos
servidor.get("/", async (peticion, respuesta) => {
    const cliente = new MongoClient(process.env.DB_URI);
    try {
        await cliente.connect();
        const db = cliente.db("tienda");
        const coleccion = db.collection("productos");
        const productos = await coleccion.find().toArray();
        respuesta.json(productos);
    } catch (error) {
        respuesta.status(500).json({ mensaje: "Error en la base de datos", error: error.message });
    } finally {
        await cliente.close();
    }
});

// Crear producto o sumar precio si ya existe
servidor.post("/crear", async (peticion, respuesta) => {
    const { nombre, precio } = peticion.body;
    const error = validarProducto({ nombre, precio });
    if (error) return respuesta.status(400).json({ mensaje: error });

    const cliente = new MongoClient(process.env.DB_URI);
    try {
        await cliente.connect();
        const db = cliente.db("tienda");
        const coleccion = db.collection("productos");

        const productoExistente = await coleccion.findOne({ nombre });
        if (productoExistente) {
            // Suma el precio si ya existe
            const nuevoPrecio = productoExistente.precio + precio;
            await coleccion.updateOne(
                { _id: productoExistente._id },
                { $set: { precio: nuevoPrecio } }
            );
            return respuesta.json({ mensaje: "Producto actualizado sumando precio", producto: { nombre, precio: nuevoPrecio } });
        }

        const resultado = await coleccion.insertOne({ nombre, precio });
        respuesta.status(201).json({ mensaje: "Producto creado", producto: { _id: resultado.insertedId, nombre, precio } });
    } catch (error) {
        respuesta.status(500).json({ mensaje: "Error en la base de datos", error: error.message });
    } finally {
        await cliente.close();
    }
});

// Actualizar producto
servidor.put("/actualizar/:id", async (peticion, respuesta) => {
    const { id } = peticion.params;
    const { nombre, precio } = peticion.body;
    const error = validarProducto({ nombre, precio });
    if (error) return respuesta.status(400).json({ mensaje: error });

    const cliente = new MongoClient(process.env.DB_URI);
    try {
        await cliente.connect();
        const db = cliente.db("tienda");
        const coleccion = db.collection("productos");

        const resultado = await coleccion.updateOne(
            { _id: new ObjectId(id) },
            { $set: { nombre, precio } }
        );

        if (resultado.matchedCount === 0) {
            return respuesta.status(404).json({ mensaje: "Producto no encontrado" });
        }

        respuesta.json({ mensaje: "Producto actualizado", producto: { _id: id, nombre, precio } });
    } catch (error) {
        respuesta.status(500).json({ mensaje: "Error en la base de datos", error: error.message });
    } finally {
        await cliente.close();
    }
});

// Eliminar producto
servidor.delete("/eliminar/:id", async (peticion, respuesta) => {
    const { id } = peticion.params;
    const cliente = new MongoClient(process.env.DB_URI);
    try {
        await cliente.connect();
        const db = cliente.db("tienda");
        const coleccion = db.collection("productos");

        const resultado = await coleccion.deleteOne({ _id: new ObjectId(id) });
        if (resultado.deletedCount === 0) {
            return respuesta.status(404).json({ mensaje: "Producto no encontrado" });
        }

        respuesta.json({ mensaje: "Producto eliminado" });
    } catch (error) {
        respuesta.status(500).json({ mensaje: "Error en la base de datos", error: error.message });
    } finally {
        await cliente.close();
    }
});

export default servidor;
