import express from "express";
import { checkAuth } from "../middlewares/is.authenticated.js";
import * as propuestaController from "./controller.js";

const router = express.Router();

// Rutas de propuestas
router.get("/", propuestaController.getPropuestas);
router.get("/:id", propuestaController.getPropuestaById);
router.post("/", propuestaController.createPropuesta);
router.put("/:id/like", checkAuth, propuestaController.likePropuesta);
router.put("/:id/dislike", checkAuth, propuestaController.dislikePropuesta);
router.put("/:id", checkAuth, propuestaController.updatePropuesta);
router.delete("/:id", checkAuth, propuestaController.deletePropuesta);

export default router;
