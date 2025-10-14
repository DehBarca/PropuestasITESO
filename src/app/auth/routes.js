import express from "express";
import * as authController from "./controller.js";

const router = express.Router();

router.post("/login", authController.login);
router.post("/registro", authController.registro);
router.post("/logout", authController.logout);

export default router;
