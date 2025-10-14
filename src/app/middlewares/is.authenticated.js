import { request, response } from "express";

import { validarToken, decodeToken } from "../utils/jwt.js";
import { User } from "../users/model.js";
import Status from "../interfaces/Status.js";

export const checkAuth = async (req, res, next) => {
  try {
    const token = req.cookies.jwt;
    const url = req.originalUrl;

    if (!token) {
      if (url.includes("api")) {
        return res
          .status(Status.UNAUTHORIZED)
          .json({ status: Status.UNAUTHORIZED, error: "Sin autorización." });
      } else {
        return res.redirect("/login.html");
      }
    }

    if (!validarToken(token)) {
      if (url.includes("api")) {
        return res
          .status(Status.UNAUTHORIZED)
          .json({ status: Status.UNAUTHORIZED, error: "Token inválido." });
      } else {
        res.clearCookie("jwt");
        return res.redirect("/login.html");
      }
    }

    const { payload } = decodeToken(token);
    req.headers.role = payload.role;

    // Asigna el usuario a req.user para rutas autenticadas
    req.user = {
      id: payload.id,
      email: payload.email,
      role: payload.role,
    };

    next();
  } catch (error) {
    console.error("Error al validar las credenciales:", error);
    res
      .status(Status.INTERNAL_ERROR)
      .json({ status: Status.INTERNAL_ERROR, error: error.message });
  }
};
