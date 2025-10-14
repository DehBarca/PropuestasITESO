import express from "express";
import { checkAuth } from "../middlewares/is.authenticated.js";
import * as comentarioController from "./controller.js";

const router = express.Router();

// Rutas de comentarios
router.get("/propuesta/:id", comentarioController.getComentariosByPropuesta);
router.post("/propuesta/:id", checkAuth, comentarioController.addComentario);
router.get("/estadisticas/:userId", comentarioController.getComentariosStats);
router.delete("/:id", checkAuth, comentarioController.deleteComentario);

export default router;
