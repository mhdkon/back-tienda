import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

export const client = new MongoClient(process.env.DB_URI);

export async function conectarDB() {
  try {
    await client.connect();
    console.log("MongoDB Atlas conectado ✅");
  } catch (error) {
    console.error("Error DB:", error);
  }
}
