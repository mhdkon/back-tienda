import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { conectarDB } from "./config/db.js";

// Rutas
import usuariosRoutes from "./routes/usuarios.js";
import productosRoutes from "./routes/productos.js";
import tiendaRoutes from "./routes/tienda.js";

dotenv.config();
const servidor = express();
const puerto = process.env.PORT || 3000;

// Middlewares
servidor.use(cors());
servidor.use(express.json());

// Conectar a la base de datos
conectarDB();

// Rutas del backend
servidor.use("/api/usuarios", usuariosRoutes);
servidor.use("/api/productos", productosRoutes);
servidor.use("/api/tienda", tiendaRoutes);

// Ruta principal
servidor.get("/", (peticion, respuesta) => {
    respuesta.send("Servidor funcionando ");
});

// Iniciar servidor
servidor.listen(puerto, () => {
    console.log(`Servidor en http://localhost:${puerto}`);
});
