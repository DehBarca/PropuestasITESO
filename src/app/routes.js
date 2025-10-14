import { Router } from "express";
import userRoutes from "./users/routes.js";
import propuestaRoutes from "./propuestas/routes.js";
import comentarioRoutes from "./comentarios/routes.js";
import authRoutes from "./auth/routes.js";

const router = Router();

router.use("/users", userRoutes);
router.use("/propuestas", propuestaRoutes);
router.use("/comentarios", comentarioRoutes);
router.use("/auth", authRoutes);

export default router;
