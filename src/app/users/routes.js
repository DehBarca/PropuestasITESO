import express from "express";
import { checkAuth } from "../middlewares/is.authenticated.js";
import {
  savePropuesta,
  getSavedPropuestas,
  getAllUsers,
  getAuthenticatedUser,
  getUserById,
  getUserByEmail,
  createUser,
  updateUser,
  deleteUser,
} from "./controller.js";

const router = express.Router();

// Guardar/Quitar propuesta de favoritos
router.post("/save/:propuestaId", checkAuth, savePropuesta);

// Obtener propuestas guardadas del usuario autenticado
router.get("/saved", checkAuth, getSavedPropuestas);

// GET all users
router.get("/", getAllUsers);

// GET authenticated user
router.get("/me", checkAuth, getAuthenticatedUser);

// GET user by ID
router.get("/:id", getUserById);

// GET user by email
router.get("/email/:email", getUserByEmail);

// POST new user
router.post("/", createUser);

// PUT update user
router.put("/:id", updateUser);

// DELETE user
router.delete("/:id", deleteUser);

export default router;
