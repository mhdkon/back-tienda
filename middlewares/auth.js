import jwt from "jsonwebtoken"
import dotenv from "dotenv"

dotenv.config()

export const autenticar = (peticion, respuesta, siguiente) => {
    const token = peticion.headers["authorization"]
    if (!token) return respuesta.status(401).send("No hay token")

    try {
        const secreto = process.env.JWT_SECRETO || "secreto123"
        const datos = jwt.verify(token, secreto)
        peticion.usuario = datos.nombre
        siguiente()
    } catch (error) {
        respuesta.status(401).send("Token no válido")
    }
}
