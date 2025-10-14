import { Router } from "express";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const publicPath = join(__dirname, "..", "..", "public");

const router = Router();

// Ruta principal
router.get("/", (req, res) => {
  res.sendFile(join(publicPath, "views", "Home.html"));
});

// Rutas de autenticación
router.get(["/login", "/login.html"], (req, res) => {
  res.sendFile(join(publicPath, "views", "login.html"));
});

router.get(["/registro", "/registro.html"], (req, res) => {
  res.sendFile(join(publicPath, "views", "registro.html"));
});

// Rutas de home
router.get(["/Home", "/Home.html"], (req, res) => {
  res.sendFile(join(publicPath, "views", "Home.html"));
});

router.get(["/HomeLoggedin", "/HomeLoggedin.html"], (req, res) => {
  res.sendFile(join(publicPath, "views", "HomeLoggedin.html"));
});

router.get(["/home.admin", "/home.admin.html"], (req, res) => {
  res.sendFile(join(publicPath, "views", "home.admin.html"));
});

// Rutas de propuestas
router.get(["/nuevapropuesta", "/nuevapropuesta.html"], (req, res) => {
  res.sendFile(join(publicPath, "views", "nuevapropuesta.html"));
});

router.get(["/editarpropuesta", "/editarpropuesta.html"], (req, res) => {
  res.sendFile(join(publicPath, "views", "editarpropuesta.html"));
});

// Rutas de usuario
router.get(["/Profile", "/Profile.html"], (req, res) => {
  res.sendFile(join(publicPath, "views", "Profile.html"));
});

router.get(["/Likes", "/Likes.html"], (req, res) => {
  res.sendFile(join(publicPath, "views", "Likes.html"));
});

// Rutas de comentarios y notificaciones
router.get(["/comentarios", "/comentarios.html"], (req, res) => {
  res.sendFile(join(publicPath, "views", "comentarios.html"));
});

router.get(["/notificaciones", "/notificaciones.html"], (req, res) => {
  res.sendFile(join(publicPath, "views", "notificaciones.html"));
});

// 404 - No necesita ruta explícita, se maneja en app.js

export default router;
